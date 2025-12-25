import { NextRequest, NextResponse } from 'next/server';
import { getDbConnection } from '../../../../lib/db';
import { RowDataPacket } from 'mysql2';

export async function GET(req: NextRequest) {
    try {
        const { searchParams } = new URL(req.url);
        const tutorId = searchParams.get('tutor_id');
        const startDate = searchParams.get('start_date');
        const endDate = searchParams.get('end_date');

        const db = await getDbConnection();

        // Build query with optional filters
        let query = 'SELECT * FROM tutor_reports WHERE 1=1';
        const params: any[] = [];

        if (tutorId) {
            query += ' AND tutor_id = ?';
            params.push(tutorId);
        }

        if (startDate) {
            query += ' AND teaching_date >= ?';
            params.push(startDate);
        }

        if (endDate) {
            query += ' AND teaching_date <= ?';
            params.push(endDate);
        }

        query += ' ORDER BY created_at DESC';

        const [rows] = await db.execute<RowDataPacket[]>(query, params);

        return NextResponse.json({
            ok: true,
            reports: rows
        });

    } catch (error) {
        console.error('Error fetching reports:', error);
        return NextResponse.json(
            { ok: false, error: 'Failed to fetch reports', reports: [] },
            { status: 500 }
        );
    }
}
