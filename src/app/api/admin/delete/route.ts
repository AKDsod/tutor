// /app/api/admin/delete/route.ts
import { NextResponse } from 'next/server';
import { getDbConnection } from '../../../../lib/db';
import { RowDataPacket } from 'mysql2';

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { keystudentID } = body;
    if (!keystudentID) return NextResponse.json({ error: "keystudentID required" }, { status: 400 });

    const db = await getDbConnection();

    const [subjectsRes] = await db.execute(`DELETE FROM subjects WHERE keystudentID = ? `, [keystudentID]);
    const [surveysRes] = await db.execute(`DELETE FROM surveys WHERE keystudentID = ? `, [keystudentID]);
    const [res] = await db.execute(`DELETE FROM students WHERE keystudentID = ? `, [keystudentID]);
    await db.end();
    return NextResponse.json({ ok: true });
  } catch (err: any) {
    console.error(err);
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}
