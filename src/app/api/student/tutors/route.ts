import { NextResponse } from "next/server";
import { getDbConnection } from "../../../../lib/db";

export async function GET() {
    try {
        const conn = await getDbConnection();

        // Fetch only approved tutors
        const [tutors] = await conn.execute(`SELECT * FROM tutors WHERE status = 'approved'`);

        // await conn.end();

        return NextResponse.json({ success: true, tutors });

    } catch (error: any) {
        console.error("Fetch tutors error:", error);
        return NextResponse.json({ success: false, tutors: [], message: error.message });
    }
}
