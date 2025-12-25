// /api/admin/schedule/route.ts
import { NextRequest, NextResponse } from "next/server";
import { getDbConnection } from "../../../../lib/db";

export async function GET(req: NextRequest) {
    let conn;
    try {
        conn = await getDbConnection();

        // ดึงข้อมูลตารางเรียนทั้งหมดของนักเรียนที่ 'confirmed'
        const query = `
            SELECT 
                s.id AS subject_id,
                s.keystudentID,
                s.subject_name,
                s.tutor_name,
                s.schedule,
                s.time, 
                s.duration, 
                s.start_date, 
                st.fullname,
                st.phone,
                st.classroom
            FROM subjects s
            JOIN students st ON s.keystudentID = st.keystudentID
            WHERE st.studentscol = 'confirmed' 
            ORDER BY s.schedule, s.time;
        `;

        const [rows] = await conn.execute(query);
        const subjects = rows as any[];

        return NextResponse.json(subjects);
    } catch (err: any) {
        console.error("Schedule API Error:", err);
        return NextResponse.json({ ok: false, error: err.message || "Unknown error" }, { status: 500 });
    } finally {
        if (conn) {
            // await conn.end();
        }
    }
}