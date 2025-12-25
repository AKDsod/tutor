// /app/api/admin/update/route.ts
import { NextResponse } from "next/server";
import { getDbConnection } from "../../../../lib/db";

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const { keystudentID, student, subjects } = body;
    if (!keystudentID || !student) return NextResponse.json({ error: "keystudentID and student required" }, { status: 400 });

    const db = await getDbConnection();

    // ตัวอย่าง: อัปเดตฟิลด์บางตัวของ students (ปรับฟิลด์ตาม schema ของคุณ)
    const fields = [];
    const values: any[] = [];
    if (student.fullname !== undefined) { fields.push("fullname = ?"); values.push(student.fullname); }
    if (student.nickname !== undefined) { fields.push("nickname = ?"); values.push(student.nickname); }
    if (student.phone !== undefined) { fields.push("phone = ?"); values.push(student.phone); }
    if (student.classroom !== undefined) { fields.push("classroom = ?"); values.push(student.classroom); }
    if (student.email !== undefined) { fields.push("email = ?"); values.push(student.email); }

    // Check for ID change
    if (student.keystudentID && student.keystudentID !== keystudentID) {
      fields.push("keystudentID = ?");
      values.push(student.keystudentID);
    }
    // Check for password change
    if (student.password) {
      fields.push("password = ?");
      values.push(student.password);
    }

    if (fields.length > 0) {
      values.push(keystudentID); // Update WHERE keystudentID = oldID
      const sql = `UPDATE students SET ${fields.join(", ")} WHERE keystudentID = ?`;
      await db.execute(sql, values);

      // If ID changed, update the variable for subsequent queries
      if (student.keystudentID && student.keystudentID !== keystudentID) {
        // Note: If foreign keys are ON UPDATE CASCADE, this is handled.
        // If not, we might need manual updates, but assuming CASCADE or simple structure for now.
        // We update the local variable to use the NEW ID for subjects updates
        // keystudentID = student.keystudentID; // Not reassigning const, but using new value below
      }
    }

    // Use the NEW ID for subject updates if it changed, otherwise OLD ID
    const targetStudentID = (student.keystudentID && student.keystudentID !== keystudentID) ? student.keystudentID : keystudentID;

    // ถ้ามี subjects array: สามารถเขียน logic เพิ่ม / อัปเดต / ลบ ได้ที่นี่
    // Example structure for subjects: [{ id, subject_name, tutor_name, fee }]
    if (Array.isArray(subjects)) {
      for (const sub of subjects) {
        if (sub.id) {
          // update existing
          const sfields = [];
          const svals: any[] = [];
          if (sub.subject_name !== undefined) { sfields.push("subject_name = ?"); svals.push(sub.subject_name); }
          if (sub.tutor_name !== undefined) { sfields.push("tutor_name = ?"); svals.push(sub.tutor_name); }
          if (sub.fee !== undefined) { sfields.push("fee = ?"); svals.push(sub.fee); }
          if (sfields.length > 0) {
            svals.push(sub.id);
            await db.execute(`UPDATE subjects SET ${sfields.join(", ")} WHERE id = ?`, svals);
          }
        } else {
          // insert new
          await db.execute(
            `INSERT INTO subjects (keystudentID, subject_name, tutor_name, fee) VALUES (?, ?, ?, ?)`,
            [targetStudentID, sub.subject_name || null, sub.tutor_name || null, sub.fee || 0]
          );
        }
      }
    }

    // 🟢 Fix: Recalculate total_fee and paid_fee for the student
    const [updatedSubjectsFound] = await db.execute('SELECT price, payment_status FROM subjects WHERE keystudentID = ?', [targetStudentID]);
    let newTotalFee = 0;
    let newPaidFee = 0;

    if (Array.isArray(updatedSubjectsFound)) {
      for (const s of updatedSubjectsFound as any[]) {
        const p = Number(s.price || 0);
        newTotalFee += p;
        if (s.payment_status === 'paid') {
          newPaidFee += p;
        }
      }
    }

    // Update student totals and overall payment_status
    const finalPaymentStatus = (newTotalFee > 0 && newPaidFee >= newTotalFee) ? 'paid' : (newPaidFee > 0 ? 'partial' : 'unpaid');

    await db.execute(
      'UPDATE students SET total_fee = ?, paid_fee = ?, payment_status = ? WHERE keystudentID = ?',
      [newTotalFee, newPaidFee, finalPaymentStatus, targetStudentID]
    );

    // await db.end();
    return NextResponse.json({ ok: true });
  } catch (err: any) {
    console.error(err);
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}
