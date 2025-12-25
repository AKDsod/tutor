import { NextResponse } from "next/server";
import { getDbConnection } from "../../../../lib/db";

export async function GET() {
    try {
        const db = await getDbConnection();

        // Check if password column exists
        const [columns] = await db.execute(`SHOW COLUMNS FROM students LIKE 'password'`);

        if (Array.isArray(columns) && columns.length === 0) {
            await db.execute(`ALTER TABLE students ADD COLUMN password VARCHAR(255) NULL`);
            console.log("Added password column to students table");
            return NextResponse.json({ message: "Added password column to students table" });
        } else {
            console.log("Password column already exists");
            return NextResponse.json({ message: "Password column already exists" });
        }

    } catch (error: any) {
        console.error("Setup failed:", error);
        return NextResponse.json({ error: error.message }, { status: 500 });
    }
}
