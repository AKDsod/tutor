import { NextResponse } from 'next/server';
import { getDbConnection } from '../../../../../lib/db';

export async function POST(request: Request) {
    try {
        const body = await request.json();
        const { subject_id, status } = body;

        if (!subject_id || !status) {
            return NextResponse.json({ error: 'Missing required fields' }, { status: 400 });
        }

        const connection = await getDbConnection();
        await connection.query(
            `UPDATE subjects SET status = ? WHERE id = ?`,
            [status, subject_id]
        );

        return NextResponse.json({ success: true });
    } catch (error) {
        console.error('Error updating subject status:', error);
        return NextResponse.json({ error: 'Failed to update status' }, { status: 500 });
    }
}
