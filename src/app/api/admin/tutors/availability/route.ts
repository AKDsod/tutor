import { NextResponse } from 'next/server';
import { getDbConnection } from '../../../../../lib/db';
import { RowDataPacket } from 'mysql2';

export const dynamic = 'force-dynamic';

export async function GET(request: Request) {
    try {
        const connection = await getDbConnection();
        // Fetch specific availability for all tutors
        // Join with tutors table to get tutor names
        // 1. Recurring Availability - DISABLED (User request: do not use tutor_availability table)
        const recurringRows: RowDataPacket[] = [];
        /* 
        await connection.query<RowDataPacket[]>(
            `SELECT ...`
        ); 
        */

        // 2. Fetch Specific Date Availability
        const [specificRows] = await connection.query<RowDataPacket[]>(
            `SELECT 
                tda.id, 
                tda.tutor_id, 
                tda.available_date, 
                tda.start_time, 
                tda.end_time,
                tda.note,
                t.full_name, 
                t.nickname,
                t.idtutor
             FROM tutor_date_availability tda
             JOIN tutors t ON tda.tutor_id = t.id
             ORDER BY tda.available_date ASC, tda.start_time ASC`
        );

        return NextResponse.json({ ok: true, recurring: recurringRows, specific: specificRows });
    } catch (error) {
        console.error('Fetch all tutor availability error:', error);
        return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
    }
}
