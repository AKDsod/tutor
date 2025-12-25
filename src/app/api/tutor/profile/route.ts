import { NextResponse } from 'next/server';
import { getDbConnection } from '../../../../lib/db';
import { RowDataPacket } from 'mysql2';

export async function GET(request: Request) {
    const { searchParams } = new URL(request.url);
    const id = searchParams.get('id');

    if (!id) {
        return NextResponse.json({ error: 'Missing tutor ID' }, { status: 400 });
    }

    try {
        const connection = await getDbConnection();

        // Fetch tutor details
        const [tutorRows] = await connection.query<RowDataPacket[]>(
            'SELECT id, idtutor, full_name, nickname, age, email, phone, hourly_rate, subjects_taught, profile_picture, status FROM tutors WHERE id = ?',
            [id]
        );

        if (tutorRows.length === 0) {
            return NextResponse.json({ error: 'Tutor not found' }, { status: 404 });
        }

        const tutor = tutorRows[0];
        try {
            tutor.subjects_taught = JSON.parse(tutor.subjects_taught || '[]');
        } catch (e) {
            tutor.subjects_taught = [];
        }

        // Fetch availability
        // Fetch availability - DISABLED
        const availabilityRows: RowDataPacket[] = [];
        /*
        const [availabilityRows] = await connection.query<RowDataPacket[]>(
            'SELECT day_of_week, start_time, end_time FROM tutor_availability WHERE tutor_id = ?',
            [id]
        );
        */

        // Fetch date availability
        const [dateAvailabilityRows] = await connection.query<RowDataPacket[]>(
            'SELECT available_date, start_time, end_time, note FROM tutor_date_availability WHERE tutor_id = ?',
            [id]
        );

        // Transform date availability into map Key: DateString -> Array
        const dateAvailabilityMap: { [key: string]: any[] } = {};
        dateAvailabilityRows.forEach((row: any) => {
            // Handle date object if returned as Date
            let dateStr = row.available_date;
            if (row.available_date instanceof Date) {
                const d = row.available_date;
                const year = d.getFullYear();
                const month = String(d.getMonth() + 1).padStart(2, '0');
                const day = String(d.getDate()).padStart(2, '0');
                dateStr = `${year}-${month}-${day}`;
            }
            if (!dateAvailabilityMap[dateStr]) {
                dateAvailabilityMap[dateStr] = [];
            }
            dateAvailabilityMap[dateStr].push({
                start_time: row.start_time,
                end_time: row.end_time,
                note: row.note || ''
            });
        });

        return NextResponse.json({
            ok: true,
            profile: tutor,
            availability: availabilityRows,
            date_availability: dateAvailabilityMap
        });

    } catch (error) {
        console.error('Fetch profile error:', error);
        return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
    }
}

export async function PUT(request: Request) {
    try {
        const body = await request.json();
        const { id, full_name, nickname, age, email, phone, hourly_rate, subjects_taught, profile_picture, availability, date_availability } = body;

        if (!id) {
            return NextResponse.json({ error: 'Missing tutor ID' }, { status: 400 });
        }

        const connection = await getDbConnection();

        // Update profile with new fields
        await connection.execute(
            'UPDATE tutors SET full_name = ?, nickname = ?, age = ?, email = ?, phone = ?, hourly_rate = ?, subjects_taught = ?, profile_picture = ? WHERE id = ?',
            [full_name, nickname || null, age || null, email, phone, hourly_rate || 0, JSON.stringify(subjects_taught || []), profile_picture || null, id]
        );

        // Update availability (Replace all)
        // Update availability (Replace all) - DISABLED
        /*
        if (Array.isArray(availability)) {
            await connection.execute('DELETE FROM tutor_availability WHERE tutor_id = ?', [id]);

            for (const slot of availability) {
                await connection.execute(
                    'INSERT INTO tutor_availability (tutor_id, day_of_week, start_time, end_time) VALUES (?, ?, ?, ?)',
                    [id, slot.day_of_week, slot.start_time, slot.end_time]
                );
            }
        }
        */

        // Update Date Availability (Replace all)
        if (date_availability && typeof date_availability === 'object') {
            await connection.execute('DELETE FROM tutor_date_availability WHERE tutor_id = ?', [id]);

            for (const [dateStr, slots] of Object.entries(date_availability)) {
                if (Array.isArray(slots)) {
                    for (const slot of slots) {
                        await connection.execute(
                            'INSERT INTO tutor_date_availability (tutor_id, available_date, start_time, end_time, note) VALUES (?, ?, ?, ?, ?)',
                            [id, dateStr, (slot as any).start_time, (slot as any).end_time, (slot as any).note || null]
                        );
                    }
                }
            }
        }

        return NextResponse.json({ ok: true, message: 'Profile updated' });

    } catch (error) {
        console.error('Update profile error:', error);
        return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
    }
}
