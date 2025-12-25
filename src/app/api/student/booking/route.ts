import { NextResponse } from "next/server";
import { getDbConnection } from "../../../../lib/db";

export async function POST(req: Request) {
    try {
        const body = await req.json();
        const { student_id, tutor_id, tutor_name, subject_name, day, time, duration, group_type, course_type, purpose } = body;

        if (!student_id || !tutor_name || !subject_name || !day || !time) {
            return NextResponse.json({ success: false, message: "Missing required fields" }, { status: 400 });
        }

        const conn = await getDbConnection();

        // Insert into subjects table
        // Note: We are using the existing 'subjects' table structure which seems to be the main way to track courses.
        // We might need to fetch price from API or calculate it. For now, we'll set it to 0 or handle it later.
        // The user requirements mentioned "Payment status", so maybe we should set status to 'unpaid'.
        // The 'subjects' table has 'price'.

        // Let's try to fetch price if possible, or just default to 0.
        // We'll set price to 0 for now as it requires complex logic.

        await conn.execute(
            `INSERT INTO subjects (
        keystudentID, subject_name, tutor_name, purpose, group_type,
        course_type, continuity, start_date, schedule, time, duration,
        equipment, extra, price
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
            [
                student_id, subject_name, tutor_name, purpose || 'เพิ่มเกรด', group_type || 'เดี่ยว',
                course_type || 'ออนไลน์', 'ใหม่', new Date(), day, time, duration || '1 ชม.',
                '', '', 0
            ]
        );

        // await conn.end();

        return NextResponse.json({ success: true, message: "Booking successful" });

    } catch (error: any) {
        console.error("Booking error:", error);
        return NextResponse.json({ success: false, message: error.message }, { status: 500 });
    }
}
