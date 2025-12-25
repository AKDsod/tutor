import { NextResponse } from "next/server";
import { getDbConnection } from "../../../../lib/db";
import { RowDataPacket } from "mysql2";

export async function POST(req: Request) {
    try {
        const body = await req.json();
        const { username, password } = body;

        console.log("Student Login Attempt:", username);

        if (!username || !password) {
            return NextResponse.json({ success: false, message: "กรุณากรอกรหัสนักเรีบนและรหัสผ่าน" }, { status: 400 });
        }

        const connection = await getDbConnection();

        const [rows] = await connection.query<RowDataPacket[]>(
            "SELECT * FROM students WHERE keystudentID = ?",
            [username]
        );

        if (rows.length > 0) {
            const student = rows[0];

            // Validate password (simple string comparison for now as requested)
            // In production, use bcrypt or argon2
            if (student.password !== password) {
                return NextResponse.json({ success: false, message: "รหัสผ่านไม่ถูกต้อง" }, { status: 401 });
            }

            // Remove password from response
            const { password: _, ...studentData } = student;
            console.log("Student Login Success:", username);
            return NextResponse.json({ success: true, student: studentData });
        } else {
            console.log("Student Login Failed: Invalid ID", username);
            return NextResponse.json({ success: false, message: "ไม่พบรหัสนักเรียนนี้ในระบบ" }, { status: 401 });
        }

    } catch (error: any) {
        console.error("Login error:", error);
        return NextResponse.json({ success: false, message: "Internal Server Error" }, { status: 500 });
    }
}
