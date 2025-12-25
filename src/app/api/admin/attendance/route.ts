import { NextResponse } from 'next/server';
import { getDbConnection } from '../../../../lib/db';
import { RowDataPacket } from 'mysql2';

export const dynamic = 'force-dynamic';

export async function GET(request: Request) {
    try {
        const { searchParams } = new URL(request.url);
        const month = searchParams.get('month'); // 1-12
        const year = searchParams.get('year'); // e.g. 2023

        const connection = await getDbConnection();

        let query = `SELECT * FROM attendance`;
        const params: any[] = [];

        if (month && year) {
            query += ` WHERE MONTH(date) = ? AND YEAR(date) = ?`;
            params.push(month, year);
        }

        const [rows] = await connection.query<RowDataPacket[]>(query, params);
        return NextResponse.json(rows);
    } catch (error) {
        console.error('Error fetching attendance:', error);
        return NextResponse.json({ error: 'Failed to fetch attendance' }, { status: 500 });
    }
}

export async function POST(request: Request) {
    try {
        const body = await request.json();
        const { subject_id, date, status } = body;

        if (!subject_id || !date) {
            return NextResponse.json({ error: 'Missing required fields' }, { status: 400 });
        }

        const connection = await getDbConnection();

        // Check if exists
        const [existing] = await connection.query<RowDataPacket[]>(
            `SELECT id FROM attendance WHERE subject_id = ? AND date = ?`,
            [subject_id, date]
        );

        if (existing.length > 0) {
            // Update
            await connection.query(
                `UPDATE attendance SET status = ? WHERE id = ?`,
                [status || 'present', existing[0].id]
            );
        } else {
            // Insert
            await connection.query(
                `INSERT INTO attendance (subject_id, date, status) VALUES (?, ?, ?)`,
                [subject_id, date, status || 'present']
            );
        }

        return NextResponse.json({ success: true });
    } catch (error) {
        console.error('Error saving attendance:', error);
        return NextResponse.json({ error: 'Failed to save attendance' }, { status: 500 });
    }
}
