import { NextResponse } from "next/server";
import { getDbConnection } from "../../../../lib/db";

export async function GET() {
  const db = await getDbConnection();

  const [rows] = await db.execute(`
    SELECT 
      subjects.*, 
      students.fullname, 
      students.phone 
    FROM subjects
    JOIN students ON subjects.keystudentID = students.keystudentID
    ORDER BY subjects.id DESC
  `);

  return NextResponse.json(rows);
}
