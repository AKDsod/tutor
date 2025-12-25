import { NextResponse } from "next/server";
import { getDbConnection } from "../../../../lib/db";

export async function GET() {
  try {
    const pool = await getDbConnection();
    const [rows] = await pool.query(`
      SELECT 
          s.keystudentID,
          s.fullname,
          s.nickname,
          s.gender,
          s.birthday,
          s.age,
          s.phone,
          s.lineid,
          s.email,
          s.classroom,
          s.school,
          s.major,
          s.parent_name,
          s.relation,
          s.parent_phone,
          sub.subject_name,
          sub.tutor_name,
          sub.purpose,
          sub.group_type,
          sub.course_type,
          sub.continuity,
          sub.start_date,
          sub.schedule,
          sub.time AS subject_time,
          sub.duration,
          sub.equipment,
          sub.extra AS subject_extra,
          sur.channel,
          sur.reason1,
          sur.reason2,
          sur.reason3,
          sur.reason4,
          sur.reason5,
          sur.reason6,
          sur.comment AS survey_comment
      FROM students s
      LEFT JOIN subjects sub ON s.keystudentID = sub.keystudentID
      LEFT JOIN surveys sur ON s.keystudentID = sur.keystudentID
      ORDER BY s.keystudentID
    `);

    return NextResponse.json(rows);
  } catch (error) {
    console.error(error);
    return NextResponse.json({ error: "เกิดข้อผิดพลาดในการดึงข้อมูล" }, { status: 500 });
  }
}
