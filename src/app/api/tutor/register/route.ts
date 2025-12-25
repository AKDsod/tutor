import { NextResponse } from "next/server";
import { getDbConnection } from "../../../../lib/db";

export async function POST(req: Request) {
    try {
        const data = await req.json();
        const { username, password, full_name, phone, email, subjects_taught } = data;

        if (!username || !password || !full_name || !phone) {
            return NextResponse.json({ success: false, message: "Missing required fields" }, { status: 400 });
        }

        const conn = await getDbConnection();

        // Check if username exists
        const [existing] = await conn.execute("SELECT * FROM tutors WHERE username = ?", [username]);
        if (Array.isArray(existing) && existing.length > 0) {
            // await conn.end();
            return NextResponse.json({ success: false, message: "Username already exists" }, { status: 400 });
        }

        // Insert new tutor with status 'pending'
        await conn.execute(
            `INSERT INTO tutors (username, password, full_name, phone, email, subjects_taught, status, created_at) VALUES (?, ?, ?, ?, ?, ?, 'pending', NOW())`,
            [username, password, full_name, phone, email || "", JSON.stringify(subjects_taught || [])]
        );

        // await conn.end();

        return NextResponse.json({ success: true, message: "Registration successful. Please wait for admin approval." });

    } catch (error: any) {
        console.error("Tutor registration error:", error);
        return NextResponse.json({ success: false, message: error.message }, { status: 500 });
    }
}
