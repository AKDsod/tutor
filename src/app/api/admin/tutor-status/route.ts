import { NextResponse } from "next/server";
import { getDbConnection } from "../../../../lib/db";

export async function PUT(req: Request) {
    try {
        const { id, status } = await req.json();

        if (!id || !status) {
            return NextResponse.json({ success: false, message: "Missing required fields" }, { status: 400 });
        }

        const conn = await getDbConnection();

        await conn.execute(
            `UPDATE tutors SET status = ? WHERE id = ?`,
            [status, id]
        );

        // await conn.end();

        return NextResponse.json({ success: true, message: "Status updated" });

    } catch (error: any) {
        console.error("Update status error:", error);
        return NextResponse.json({ success: false, message: error.message }, { status: 500 });
    }
}
