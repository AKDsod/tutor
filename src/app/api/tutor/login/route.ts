import { NextResponse } from 'next/server';
import { getDbConnection } from '../../../../lib/db';
import { RowDataPacket } from 'mysql2';

export async function POST(request: Request) {
    try {
        const body = await request.json();
        const { idtutor, password } = body;

        if (!idtutor || !password) {
            return NextResponse.json({ error: 'Missing credentials' }, { status: 400 });
        }

        const connection = await getDbConnection();

        const [rows] = await connection.query<RowDataPacket[]>(
            'SELECT * FROM tutors WHERE idtutor = ?',
            [idtutor]
        );

        if (rows.length === 0) {
            return NextResponse.json({ error: 'Invalid Tutor ID or Password' }, { status: 401 });
        }

        const tutor = rows[0];

        // Validate password (simple comparison for now)
        if (tutor.password !== password) {
            return NextResponse.json({ error: 'Invalid Tutor ID or Password' }, { status: 401 });
        }

        // In a real app, we would use a secure session or JWT here.
        // For this iteration, we return the user info for client-side storage.
        return NextResponse.json({
            ok: true,
            tutor: {
                id: tutor.id,
                idtutor: tutor.idtutor,
                full_name: tutor.full_name,
                status: tutor.status
            }
        });

    } catch (error) {
        console.error('Login error:', error);
        return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
    }
}
