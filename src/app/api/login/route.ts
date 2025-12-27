import { NextResponse } from "next/server";
import { getDbConnection } from "../../../lib/db";
import { RowDataPacket } from "mysql2";

export async function POST(req: Request) {
    try {
        const body = await req.json();
        const { username, password } = body;

        console.log("Unified Login Attempt:", username);

        if (!username || !password) {
            return NextResponse.json({ success: false, message: "กรุณากรอกรหัสผู้ใช้งานและรหัสผ่าน" }, { status: 400 });
        }

        const connection = await getDbConnection();

        // 1. Check Admin (Database Check)
        const [adminRows] = await connection.query<RowDataPacket[]>(
            "SELECT * FROM admins WHERE username = ?",
            [username]
        );

        if (adminRows.length > 0) {
            const admin = adminRows[0];
            if (admin.password === password) { // Note: Should use hashing in production
                console.log("Login Success: Admin", username);
                return NextResponse.json({
                    success: true,
                    role: 'admin',
                    redirectUrl: '/admin',
                    user: { ...admin, password: '' }
                });
            }
        }

        // 2. Check Student
        const [studentRows] = await connection.query<RowDataPacket[]>(
            "SELECT * FROM students WHERE keystudentID = ?",
            [username]
        );

        if (studentRows.length > 0) {
            const student = studentRows[0];
            if (student.password === password) { // Note: Should use hashing in production
                console.log("Login Success: Student", username);
                return NextResponse.json({
                    success: true,
                    role: 'student',
                    redirectUrl: '/student/dashboard',
                    user: { ...student, password: '' } // Send back user info without password
                });
            }
        }

        // 3. Check Tutor
        const [tutorRows] = await connection.query<RowDataPacket[]>(
            "SELECT * FROM tutors WHERE idtutor = ?",
            [username]
        );

        if (tutorRows.length > 0) {
            const tutor = tutorRows[0];
            if (tutor.password === password) { // Note: Should use hashing in production
                console.log("Login Success: Tutor", username);
                return NextResponse.json({
                    success: true,
                    role: 'tutor',
                    redirectUrl: '/tutor/dashboard',
                    user: { ...tutor, password: '' }
                });
            }
        }

        // If we reach here, no match found or password incorrect
        console.log("Login Failed:", username);
        return NextResponse.json({ success: false, message: "รหัสผู้ใช้งานหรือรหัสผ่านไม่ถูกต้อง" }, { status: 401 });

    } catch (error: any) {
        console.error("Login error:", error);
        return NextResponse.json({ success: false, message: "Internal Server Error" }, { status: 500 });
    }
}
