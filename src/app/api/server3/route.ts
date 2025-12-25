import mysql from "mysql2/promise";
import { RowDataPacket } from "mysql2/promise";
import { getDbConnection } from "../../../lib/db";

// ----------------------------------------------------------------
// 1. POST Function
// ----------------------------------------------------------------
export async function POST(req: Request) {
  try {
    const data = await req.json();

    // 🟢 Fix: Sanitize birthday if it is an ISO string (e.g. 2010-07-08T17:00:00.000Z)
    if (typeof data.birthday === 'string' && data.birthday.includes('T')) {
      try {
        // Convert to YYYY-MM-DD using Thai timezone
        data.birthday = new Date(data.birthday).toLocaleDateString('en-CA', { timeZone: 'Asia/Bangkok' });
      } catch (e) {
        // Fallback
        data.birthday = data.birthday.split('T')[0];
      }
    }

    const conn = await getDbConnection();

    // 🟢 1.1 ตรวจสอบว่าเป็นคำขอคำนวณราคาแบบเดี่ยวหรือไม่
    if (
      !data.subjects &&
      data.classroom &&
      data.groupType &&
      data.continuity &&
      data.purpose
    ) {
      const price = await calculatePriceFromDB(
        conn,
        data.classroom,
        data.groupType,
        data.continuity,
        data.purpose
      );

      // await conn.end();

      return new Response(JSON.stringify({ price }), {
        status: 200,
        headers: { 'Content-Type': 'application/json' },
      });
    }

    // ----------------------------------------------------------------
    // ส่วนที่เหลือจะทำงานต่อเมื่อเป็น Full Form Submission เท่านั้น
    // ----------------------------------------------------------------

    // 1.2 คำนวณค่าเรียนรวม (Server-side calculation for security)
    let totalFee = 0;

    if (data.subjects && Array.isArray(data.subjects)) {
      for (const subj of data.subjects) {
        const basePrice = await calculatePriceFromDB(
          conn,
          data.classroom,
          subj.group_type,
          subj.continuity,
          subj.purpose
        );

        // Calculate final price for this subject (including hours/duration multipliers)
        let finalPrice = 0;

        if (subj.continuity === "เต็มเทอม" || subj.continuity === "ครึ่งเทอม") {
          // Fixed price for full/half term
          finalPrice = basePrice;
        } else if (subj.continuity === "คอร์สสั้น") {
          // Short course: base price × total hours
          const totalHours = subj.totalHours ? parseFloat(subj.totalHours) : 0;
          finalPrice = basePrice * totalHours;
        } else {
          // Monthly or other: base price × duration
          const hourMatch = subj.duration.match(/([\d\.]+)/);
          const hour = hourMatch ? parseFloat(hourMatch[1]) : 1;
          finalPrice = basePrice * hour;
        }

        // --- Calculate Remaining Hours and Total Hours for Student Credit System ---
        let remainingHours = 0;
        let totalHours = 0;
        if (subj.continuity === "เต็มเทอม") {
          remainingHours = 24;
          totalHours = 24;
        } else if (subj.continuity === "ครึ่งเทอม") {
          remainingHours = 12;
          totalHours = 12;
        } else if (subj.continuity === "คอร์สสั้น") {
          const hours = subj.totalHours ? parseFloat(subj.totalHours) : 0;
          remainingHours = hours;
          totalHours = hours;
        }
        subj.remaining_hours = remainingHours;
        subj.totalHours = totalHours;
        // ---------------------------------------------------------

        // Store the final price (rounded to integer) for this subject
        subj.price = Math.round(finalPrice);

        // Add to total fee
        totalFee += subj.price;
      }
    }

    data.total_fee = Math.round(totalFee);

    // 1.3 บันทึกข้อมูลลงฐานข้อมูล

    // บันทึกข้อมูลนักเรียน
    await conn.execute(
      `INSERT INTO students (
        keystudentID, fullname, nickname, gender, birthday, age,
        phone, lineid, email, classroom, school, major,
        parent_name, relation, parent_phone, total_fee
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
      ON DUPLICATE KEY UPDATE
        fullname=VALUES(fullname), nickname=VALUES(nickname),
        gender=VALUES(gender), birthday=VALUES(birthday),
        age=VALUES(age), phone=VALUES(phone),
        lineid=VALUES(lineid), email=VALUES(email),
        classroom=VALUES(classroom), school=VALUES(school),
        major=VALUES(major), parent_name=VALUES(parent_name),
        relation=VALUES(relation), parent_phone=VALUES(parent_phone),
        total_fee=VALUES(total_fee)
      `,
      [
        data.keystudentID, data.fullname, data.nickname, data.gender,
        data.birthday, data.age, data.phone, data.lineid, data.email,
        data.classroom, data.school, data.major, data.parent_name,
        data.relation, data.parent_phone, data.total_fee
      ]
    );

    // บันทึกข้อมูลวิชา
    if (data.subjects && Array.isArray(data.subjects)) {
      for (const subj of data.subjects) {
        await conn.execute(
          `INSERT INTO subjects (
                  keystudentID, subject_name, tutor_name, purpose, group_type,
                  course_type, continuity, start_date, schedule, time, duration,
                  equipment, extra, price, totalHours, remaining_hours
                ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
          [
            data.keystudentID, subj.subject_name, subj.tutor_name,
            subj.purpose, subj.group_type, subj.course_type,
            subj.continuity, subj.start_date, subj.schedule,
            subj.time, subj.duration, subj.equipment, subj.extra,
            subj.price, subj.totalHours || 0, subj.remaining_hours || 0
          ]
        );
      }
    }

    // บันทึกแบบสอบถาม
    await conn.execute(
      `INSERT INTO surveys (
        keystudentID, channel, reason1, reason2, reason3, reason4, reason5, reason6, comment
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        data.keystudentID,
        data.channel || "",
        data.reason1 || false,
        data.reason2 || false,
        data.reason3 || false,
        data.reason4 || false,
        data.reason5 || false,
        data.reason6 || false,
        data.comment || "",
      ]
    );

    // await conn.end();

    return new Response(JSON.stringify({ success: true }));
  } catch (error: any) {
    console.error("❌ Error:", error);
    return new Response(
      JSON.stringify({ success: false, message: error.message }),
      { status: 500 }
    );
  }
}

// ----------------------------------------------------------------
// 2. Helper Functions สำหรับคำนวณราคาจาก DB
// ----------------------------------------------------------------

/**
 * ดึงราคาเหมา (Fixed Price) จากฐานข้อมูล
 * @param conn MySQL Connection
 * @param classroomKey 'มัธยมต้น/ปลาย' หรือ 'ปริญญาตรี'
 * @param key Key สำหรับค้นหา (เช่น 'เต็มเทอม', 'ครึ่งเทอม', 'ติวเร่งด่วนก่อนสอบ')
 * @returns price number หรือ null
 */
async function getFixedPrice(conn: any, classroomKey: string, key: string): Promise<number | null> {
  const [rows] = await conn.execute(
    `SELECT Price FROM tutorprices_fixed 
         WHERE ClassroomKey = ? AND CourseType = ? 
         LIMIT 1`,
    [classroomKey, key]
  );
  if (Array.isArray(rows) && rows.length > 0) {
    return (rows as any[])[0].Price;
  }
  return null;
}


/**
 * ดึงราคาต่อชั่วโมง (Hourly Price) จากฐานข้อมูล
 * @param conn MySQL Connection
 * @param classroomKey 'มัธยมต้น/ปลาย' หรือ 'ปริญญาตรี'
 * @param groupType 'เดี่ยว', 'กลุ่มเล็ก', 'กลุ่มใหญ่'
 * @returns price number หรือ null
 */
async function getHourlyPrice(conn: any, classroomKey: string, groupType: string): Promise<number | null> {
  const [rows] = await conn.execute(
    `SELECT Price FROM tutorprices_hourly
         WHERE ClassroomKey = ? AND GroupType = ?
         LIMIT 1`,
    [classroomKey, groupType]
  );
  if (Array.isArray(rows) && rows.length > 0) {
    return (rows as any[])[0].Price;
  }
  return null;
}


/**
 * ตรรกะหลักในการคำนวณหาราคาต่อชั่วโมง/ต่อคอร์สที่ถูกต้อง
 * @param conn MySQL Connection
 * @param classroom ระดับชั้น
 * @param groupType ลักษณะกลุ่มเรียน
 * @param continuity ความต่อเนื่อง ('คอร์สสั้น', 'รายเดือน', 'เต็มเทอม', 'ครึ่งเทอม')
 * @param purpose วัตถุประสงค์
 * @returns base price (ต่อชั่วโมง/ต่อคอร์ส)
 */
async function calculatePriceFromDB(conn: any, classroom: string, groupType: string, continuity: string, purpose: string): Promise<number> {
  // Normalize Classroom Key
  const levelKey =
    ["มัธยมต้น", "มัธยมปลาย"].includes(classroom)
      ? "มัธยมต้น/ปลาย"
      : classroom;

  // 1) Fixed ราคาตาม continuity เช่น "เต็มเทอม", "ครึ่งเทอม"
  const fixedByContinuity = await getFixedPrice(conn, levelKey, continuity);
  if (fixedByContinuity !== null) return fixedByContinuity;

  // 2) ติวเร่งด่วนก่อนสอบ (ราคาพิเศษต่อชั่วโมง)
  if (purpose === "ติวเร่งด่วนก่อนสอบ") {
    const urgent = await getFixedPrice(conn, levelKey, "ติวเร่งด่วนก่อนสอบ");
    if (urgent !== null) return urgent;
  }

  // 3) ราคาต่อชั่วโมง (hourly)
  const hourly = await getHourlyPrice(conn, levelKey, groupType);
  if (hourly !== null) return hourly;

  return 0; // คืน 0 ถ้าหาไม่เจอ
}