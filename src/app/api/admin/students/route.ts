import { NextResponse } from 'next/server';
import { getDbConnection } from '../../../../lib/db';
import { RowDataPacket } from 'mysql2';

export async function GET(request: Request) {
    try {
        const connection = await getDbConnection();
        // Fetch students - Select ALL columns to ensure we get email, school, etc.
        const [students] = await connection.query<RowDataPacket[]>('SELECT * FROM students ORDER BY created_at DESC');

        // Fetch subjects
        const [subjects] = await connection.query<RowDataPacket[]>('SELECT * FROM subjects');

        // Map subjects to students and calculate payment status
        const studentsWithSubjects = students.map((student: any) => {
            const studentSubjects = Array.isArray(subjects) ? subjects.filter((subj: any) => subj.keystudentID === student.keystudentID) : [];

            // Mimic admin/all logic for payment status
            const totalFee = Number(student.total_fee || studentSubjects.reduce((acc: number, x: any) => acc + (Number(x.price || x.fee || 0)), 0));
            const paidFee = Number(student.paid_fee || studentSubjects.reduce((acc: number, x: any) => acc + (Number(x.paid || 0)), 0));

            const isPaid = student.payment_status === 'paid' || (totalFee > 0 && paidFee >= totalFee);

            return {
                ...student,
                subjects: studentSubjects,
                total_fee: totalFee,
                paid_fee: paidFee,
                payment_status: isPaid ? 'paid' : 'unpaid'
            };
        });

        return NextResponse.json({ ok: true, students: studentsWithSubjects });
    } catch (error) {
        console.error('Fetch students error:', error);
        return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
    }
}

export async function POST(request: Request) {
    try {
        const body = await request.json();
        const { keystudentID, fullname, nickname, phone, classroom, password } = body;

        if (!keystudentID || !fullname) {
            return NextResponse.json({ error: 'Missing required fields (Student ID, Fullname)' }, { status: 400 });
        }

        const connection = await getDbConnection();

        // Check if ID exists
        const [existing] = await connection.query<RowDataPacket[]>('SELECT keystudentID FROM students WHERE keystudentID = ?', [keystudentID]);
        if (existing.length > 0) {
            return NextResponse.json({ error: 'Student ID already exists' }, { status: 400 });
        }

        // Use provided password or fallback
        const finalPassword = password || "nopassword";

        await connection.execute(
            'INSERT INTO students (keystudentID, password, fullname, nickname, phone, classroom, created_at) VALUES (?, ?, ?, ?, ?, ?, NOW())',
            [keystudentID, finalPassword, fullname, nickname || '', phone || '', classroom || '']
        );

        return NextResponse.json({ ok: true, message: 'Student created' });

    } catch (error) {
        console.error('Create student error:', error);
        return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
    }
}

export async function PUT(request: Request) {
    try {
        const body = await request.json();
        const {
            keystudentID, fullname, nickname, gender, phone, lineid,
            email, classroom, school, major, parent_name, relation, parent_phone,
            password, old_keystudentID // Add old_keystudentID and password
        } = body;
        let { birthday } = body;

        // 🟢 Fix: Sanitize birthday to remove ISO time (e.g. 2010-07-08T17:00:00.000Z)
        if (typeof birthday === 'string' && birthday.includes('T')) {
            birthday = birthday.split('T')[0];
        }

        const targetID = old_keystudentID || keystudentID;

        if (!targetID) {
            return NextResponse.json({ error: 'Missing Student ID' }, { status: 400 });
        }

        const connection = await getDbConnection();

        await connection.execute(
            `UPDATE students SET 
                keystudentID = ?,
                password = ?,
                fullname = ?,
                nickname = ?, 
                gender = ?,
                birthday = ?,
                phone = ?, 
                lineid = ?,
                email = ?, 
                classroom = ?, 
                school = ?, 
                major = ?,
                parent_name = ?, 
                relation = ?,
                parent_phone = ?
            WHERE keystudentID = ?`,
            [
                keystudentID, // New ID (or same)
                password || null, // Password
                fullname || null,
                nickname || null,
                gender || null,
                birthday || null,
                phone || null,
                lineid || null,
                email || null,
                classroom || null,
                school || null,
                major || null,
                parent_name || null,
                relation || null,
                parent_phone || null,
                targetID // Use old ID for lookup
            ]
        );

        if (body.subjects && Array.isArray(body.subjects)) {
            // 1. Get existing subject IDs
            const [existingSubjects] = await connection.query<RowDataPacket[]>('SELECT id FROM subjects WHERE keystudentID = ?', [keystudentID]);
            const existingIds = existingSubjects.map((s: any) => s.id);
            const incomingIds = body.subjects.map((s: any) => s.id).filter((id: any) => id); // Filter out new/null IDs

            // 2. Determine IDs to delete
            const idsToDelete = existingIds.filter(id => !incomingIds.includes(id));
            if (idsToDelete.length > 0) {
                await connection.query(`DELETE FROM subjects WHERE id IN (?)`, [idsToDelete]);
            }

            // 3. Loop through incoming subjects to Update or Insert
            for (const subj of body.subjects) {
                let {
                    id, subject_name, tutor_name, purpose, group_type, course_type,
                    continuity, start_date, schedule, time, duration, price, payment_status, remaining_hours
                } = subj;

                // 🟢 Fix: Sanitize start_date to remove ISO time
                if (typeof start_date === 'string' && start_date.includes('T')) {
                    start_date = start_date.split('T')[0];
                }

                // Ensure price is a number
                const priceVal = Number(price || 0);
                const remainingHoursVal = Number(remaining_hours || 0);

                if (id && existingIds.includes(id)) {
                    // Update
                    await connection.execute(
                        `UPDATE subjects SET 
                            subject_name=?, tutor_name=?, purpose=?, group_type=?, course_type=?, 
                            continuity=?, start_date=?, schedule=?, time=?, duration=?, price=?, payment_status=?, remaining_hours=?
                         WHERE id=?`,
                        [
                            subject_name, tutor_name, purpose, group_type, course_type,
                            continuity, start_date, schedule, time, duration, priceVal, payment_status, remainingHoursVal,
                            id
                        ]
                    );
                } else {
                    // Insert
                    await connection.execute(
                        `INSERT INTO subjects (
                            keystudentID, subject_name, tutor_name, purpose, group_type, course_type, 
                            continuity, start_date, schedule, time, duration, price, payment_status, remaining_hours
                        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
                        [
                            keystudentID, subject_name, tutor_name, purpose, group_type, course_type,
                            continuity, start_date, schedule, time, duration, priceVal, payment_status, remainingHoursVal
                        ]
                    );
                }
            }

            // 🟢 Fix: Recalculate total_fee and paid_fee for the student
            const [updatedSubjectsFound] = await connection.query<RowDataPacket[]>('SELECT price, payment_status FROM subjects WHERE keystudentID = ?', [keystudentID]);
            let newTotalFee = 0;
            let newPaidFee = 0;

            for (const s of updatedSubjectsFound) {
                const p = Number(s.price || 0);
                newTotalFee += p;
                if (s.payment_status === 'paid') {
                    newPaidFee += p;
                }
            }

            // Update student totals and overall payment_status
            const finalPaymentStatus = (newTotalFee > 0 && newPaidFee >= newTotalFee) ? 'paid' : (newPaidFee > 0 ? 'partial' : 'unpaid');

            await connection.execute(
                'UPDATE students SET total_fee = ?, paid_fee = ?, payment_status = ? WHERE keystudentID = ?',
                [newTotalFee, newPaidFee, finalPaymentStatus, keystudentID]
            );
        }

        return NextResponse.json({ ok: true, message: 'Updated successfully' });
    } catch (error: any) {
        console.error('Update student error:', error);
        return NextResponse.json({ error: error.message || 'Internal Server Error' }, { status: 500 });
    }
}

export async function DELETE(request: Request) {
    try {
        const body = await request.json();
        const { id } = body; // This 'id' will now be the keystudentID passed from frontend

        if (!id) return NextResponse.json({ error: 'Missing ID' }, { status: 400 });

        const connection = await getDbConnection();
        // 🟢 Fix: Delete associated data first
        await connection.execute('DELETE FROM subjects WHERE keystudentID = ?', [id]);
        await connection.execute('DELETE FROM surveys WHERE keystudentID = ?', [id]);
        // Delete using keystudentID
        await connection.execute('DELETE FROM students WHERE keystudentID = ?', [id]);

        return NextResponse.json({ ok: true, message: 'Student deleted' });
    } catch (error) {
        console.error('Delete student error:', error);
        return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
    }
}
