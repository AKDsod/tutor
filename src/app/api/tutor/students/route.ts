import { NextResponse } from 'next/server';
import { getDbConnection } from '../../../../lib/db';
import { RowDataPacket } from 'mysql2';

export async function GET(request: Request) {
    const { searchParams } = new URL(request.url);
    const tutorName = searchParams.get('tutor_name'); // We link by name for now as per existing schema

    if (!tutorName) {
        return NextResponse.json({ error: 'Missing tutor name' }, { status: 400 });
    }

    try {
        const connection = await getDbConnection();

        // Fetch students enrolled in subjects taught by this tutor
        // Note: The 'subjects' table has 'tutor_name'. We use that to link.
        const [rows] = await connection.query<RowDataPacket[]>(
            `SELECT 
        st.keystudentID, st.fullname, st.nickname, st.phone, st.classroom,
        s.subject_name, s.schedule, s.time, s.status AS subject_status, s.payment_status
    FROM subjects s
    JOIN students st ON s.keystudentID = st.keystudentID
    WHERE s.tutor_name = ? AND s.payment_status = 'paid'`,
            [tutorName]
        );

        return NextResponse.json({ ok: true, students: rows });

    } catch (error) {
        console.error('Fetch students error:', error);
        return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
    }
}
