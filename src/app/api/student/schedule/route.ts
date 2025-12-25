import { NextResponse } from "next/server";
import { getDbConnection } from "../../../../lib/db";

export async function GET(req: Request) {
    try {
        const { searchParams } = new URL(req.url);
        const id = searchParams.get("id");

        if (!id) {
            return NextResponse.json({ success: false, message: "Missing student ID" }, { status: 400 });
        }

        const conn = await getDbConnection();

        // Fetch subjects for the student
        const [subjects] = await conn.execute(
            `SELECT * FROM subjects WHERE keystudentID = ?`,
            [id]
        );

        // Fetch student payment status to show on schedule?
        // For now, let's assume payment status is global for the student or per subject if we had it.
        // The admin API calculates it. Let's just fetch student status too.
        const [studentRows] = await conn.execute(
            `SELECT payment_status FROM students WHERE keystudentID = ?`,
            [id]
        );

        const studentStatus = (studentRows as any[])[0]?.payment_status || 'unpaid';

        // await conn.end();

        const schedule = (subjects as any[]).map(s => ({
            ...s,
            payment_status: s.payment_status || 'unpaid',
            remaining_hours: s.remaining_hours || 0
        }));

        return NextResponse.json({ ok: true, schedule });

    } catch (error: any) {
        console.error("Schedule fetch error:", error);
        return NextResponse.json({ success: false, message: error.message }, { status: 500 });
    }
}
