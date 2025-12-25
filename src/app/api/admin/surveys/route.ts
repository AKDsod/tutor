import { NextResponse } from "next/server";
import { getDbConnection } from "../../../../lib/db";

export async function GET() {
  const db = await getDbConnection();

  const [rows] = await db.execute(`
    SELECT 
      surveys.*,
      students.fullname,
      students.phone
    FROM surveys
    JOIN students ON surveys.keystudentID = students.keystudentID
    ORDER BY surveys.id DESC
  `);

  return NextResponse.json(rows);
}
