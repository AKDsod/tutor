import { NextResponse } from 'next/server';
import { getDbConnection } from '../../../../lib/db';
import { RowDataPacket } from 'mysql2';

export async function GET(request: Request) {
    try {
        const connection = await getDbConnection();
        const [rows] = await connection.query<RowDataPacket[]>(
            'SELECT id, idtutor, full_name, nickname, age, email, phone, hourly_rate, subjects_taught, profile_picture, status, created_at FROM tutors ORDER BY created_at DESC'
        );

        // Parse subjects_taught JSON
        const tutors = rows.map(t => ({
            ...t,
            subjects_taught: typeof t.subjects_taught === 'string' ? JSON.parse(t.subjects_taught) : t.subjects_taught
        }));

        return NextResponse.json({ ok: true, tutors });
    } catch (error) {
        console.error('Fetch tutors error:', error);
        return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
    }
}

export async function POST(request: Request) {
    try {
        const body = await request.json();
        const { idtutor: providedIdtutor, full_name, nickname, age, phone, hourly_rate, subjects_taught, profile_picture, password: providedPassword } = body;

        // ... (existing code)

        // Use provided password or generate random
        const password = providedPassword || Math.random().toString(36).slice(-8);

        if (!full_name) {
            return NextResponse.json({ error: 'Missing full name' }, { status: 400 });
        }

        const connection = await getDbConnection();

        let idtutor = providedIdtutor?.trim();

        // If idtutor is provided, check if it already exists
        if (idtutor) {
            const [existing] = await connection.query<RowDataPacket[]>(
                'SELECT id FROM tutors WHERE idtutor = ?',
                [idtutor]
            );
            if (existing.length > 0) {
                return NextResponse.json({ error: 'รหัสติวเตอร์นี้มีอยู่แล้ว (IDtutor already exists)' }, { status: 400 });
            }
        } else {
            // Auto-generate IDtutor in format T1001, T1002, etc.
            const [maxIdResult] = await connection.query<RowDataPacket[]>(
                'SELECT MAX(CAST(SUBSTRING(idtutor, 2) AS UNSIGNED)) as max_num FROM tutors WHERE idtutor LIKE "T%"'
            );
            const maxNum = maxIdResult[0]?.max_num || 1000;
            idtutor = `T${maxNum + 1}`;
        }



        // Insert new tutor with all fields
        await connection.execute(
            `INSERT INTO tutors (idtutor, password, full_name, nickname, age, phone, hourly_rate, subjects_taught, profile_picture, status) 
             VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
            [
                idtutor,
                password,
                full_name,
                nickname || null,
                age || null,
                phone || null,
                hourly_rate || 0,
                JSON.stringify(subjects_taught || []),
                profile_picture || null,
                'approved'
            ]
        );

        return NextResponse.json({
            ok: true,
            message: 'Tutor created',
            credentials: { idtutor, password }
        });

    } catch (error) {
        console.error('Create tutor error:', error);
        return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
    }
}

export async function DELETE(request: Request) {
    try {
        const body = await request.json();
        const { id } = body;

        console.log("Processing DELETE for ID:", id); // LOG input

        if (!id) {
            return NextResponse.json({ error: 'Missing ID' }, { status: 400 });
        }

        const connection = await getDbConnection();

        // 1. Delete availability records first
        const [availResult] = await connection.execute('DELETE FROM tutor_availability WHERE tutor_id = ?', [id]);
        console.log("Deleted availability rows:", (availResult as any).affectedRows);

        // 2. Delete tutor
        const [tutorResult] = await connection.execute('DELETE FROM tutors WHERE id = ?', [id]);
        console.log("Deleted tutor rows:", (tutorResult as any).affectedRows);

        // Check if actually deleted
        if ((tutorResult as any).affectedRows === 0) {
            return NextResponse.json({ error: 'Tutor not found or already deleted', details: `ID ${id} not found in tutors table` }, { status: 404 });
        }

        return NextResponse.json({ ok: true, message: 'Tutor deleted successfully' });
    } catch (error: any) {
        console.error('Delete tutor error:', error);
        // Handle Foreign Key constraint error specifically
        if (error.code === 'ER_ROW_IS_REFERENCED_2') {
            return NextResponse.json({ error: 'ไม่สามารถลบได้เนื่องจากมีข้อมูลที่เกี่ยวข้อง (เช่น ตารางเรียน/การจอง)' }, { status: 400 });
        }
        return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
    }
}

export async function PUT(request: Request) {
    try {
        const body = await request.json();
        const { id, full_name, nickname, age, phone, hourly_rate, subjects_taught, profile_picture, status, password } = body;

        if (!id) {
            return NextResponse.json({ error: 'Missing ID' }, { status: 400 });
        }

        const connection = await getDbConnection();

        // Build the update query dynamically based on provided fields
        const fieldsToUpdate: string[] = [];
        const values: any[] = [];

        if (full_name !== undefined) {
            fieldsToUpdate.push('full_name = ?');
            values.push(full_name);
        }
        if (nickname !== undefined) {
            fieldsToUpdate.push('nickname = ?');
            values.push(nickname || null);
        }
        if (age !== undefined) {
            fieldsToUpdate.push('age = ?');
            values.push(age || null);
        }
        if (phone !== undefined) {
            fieldsToUpdate.push('phone = ?');
            values.push(phone || null);
        }
        if (hourly_rate !== undefined) {
            fieldsToUpdate.push('hourly_rate = ?');
            values.push(hourly_rate || 0);
        }
        if (subjects_taught !== undefined) {
            fieldsToUpdate.push('subjects_taught = ?');
            values.push(JSON.stringify(subjects_taught || []));
        }
        if (profile_picture !== undefined) {
            fieldsToUpdate.push('profile_picture = ?');
            values.push(profile_picture || null);
        }
        if (password !== undefined) {
            fieldsToUpdate.push('password = ?');
            values.push(password);
        }
        if (status !== undefined) {
            fieldsToUpdate.push('status = ?');
            values.push(status);
        }

        if (fieldsToUpdate.length === 0) {
            return NextResponse.json({ ok: true, message: 'No changes provided' });
        }

        values.push(id); // For WHERE clause

        const sql = `UPDATE tutors SET ${fieldsToUpdate.join(', ')} WHERE id = ?`;

        await connection.execute(sql, values);

        return NextResponse.json({ ok: true, message: 'Tutor updated successfully' });

    } catch (error) {
        console.error('Update tutor error:', error);
        return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
    }
}
