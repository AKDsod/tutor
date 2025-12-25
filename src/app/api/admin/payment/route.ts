import { NextResponse } from "next/server";
import { getDbConnection } from '../../../../lib/db';

export async function POST(req: Request) {
    let conn;
    try {
        const body = await req.json();
        const { keystudentID, paid_fee, payment_status, studentscol, payments, subjects } = body;

        // 1. ตรวจสอบพารามิเตอร์หลัก
        if (!keystudentID || paid_fee == null || !payment_status || !studentscol) {
            return NextResponse.json({ ok: false, error: "Missing required parameters" }, { status: 400 });
        }

        // 🚨 การแก้ไข: แปลง payments Array ให้เป็น JSON String สำหรับ MySQL
        const paymentsJson = JSON.stringify(payments || []);

        conn = await getDbConnection();

        // 2. อัปเดตสถานะการจ่ายเงินของแต่ละวิชา (ถ้ามีส่งมา)
        if (subjects && Array.isArray(subjects)) {
            for (const subj of subjects) {
                // เราต้องใช้วิธีระบุวิชาที่ถูกต้อง ถ้ามี id ก็ใช้ id
                if (subj.id) {
                    await conn.execute(
                        `UPDATE subjects SET payment_status = ? WHERE id = ?`,
                        [subj.payment_status || 'unpaid', subj.id]
                    );
                } else {
                    // ถ้าไม่มี id อาจจะต้องใช้เงื่อนไขอื่น หรือข้ามไป
                    // ในกรณีนี้เราสมมติว่ามี id เพราะดึงมาจาก DB
                    console.warn("Subject missing ID, skipping update:", subj);
                }
            }
        }

        // 3. อัปเดตข้อมูลนักเรียน (ตัด column subjects ออก เพราะไม่มีในตาราง students แล้ว)
        const updateStudentQuery = `
            UPDATE students 
            SET paid_fee = ?, payment_status = ?, studentscol = ?, payments = ? 
            WHERE keystudentID = ?
        `;
        const params = [paid_fee, payment_status, studentscol, paymentsJson, keystudentID];

        await conn.execute(updateStudentQuery, params);

        return NextResponse.json({ ok: true });
    } catch (err: any) {
        console.error("Payment API Error:", err);
        return NextResponse.json({ ok: false, error: err.message || "Unknown error" }, { status: 500 });
    } finally {
        if (conn) {
            // await conn.end();
        }
    }
}