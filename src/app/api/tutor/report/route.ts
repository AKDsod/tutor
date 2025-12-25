import { NextRequest, NextResponse } from 'next/server';
import { getDbConnection } from '../../../../lib/db';

export async function POST(req: NextRequest) {
    try {
        const body = await req.json();
        const {
            tutorId,
            tutorName,
            tutorNickname,
            studentId,
            studentNickname,
            level,
            subject,
            teachingDate,
            startTime,
            endTime,
            duration,
            teachingFee,
            timeliness,
            objectives,
            feedback,
            documentNeeded,
            makeupClass,
            additionalInfo
        } = body;

        // Validate required fields
        if (!tutorId || !tutorName || !subject || !teachingDate) {
            return NextResponse.json(
                { ok: false, error: 'Missing required fields' },
                { status: 400 }
            );
        }

        const pool = await getDbConnection();
        const connection = await pool.getConnection();

        try {
            // Start Transaction to ensure all updates happen or none
            await connection.beginTransaction();

            // 1. Create table if it doesn't exist (Keeping original logic)
            await connection.execute(`
                CREATE TABLE IF NOT EXISTS tutor_reports (
                    id INT AUTO_INCREMENT PRIMARY KEY,
                    tutor_id VARCHAR(50) NOT NULL,
                    tutor_name VARCHAR(255) NOT NULL,
                    tutor_nickname VARCHAR(100),
                    student_id VARCHAR(255),
                    student_nickname VARCHAR(255),
                    level VARCHAR(100),
                    subject VARCHAR(255),
                    teaching_date DATE,
                    start_time VARCHAR(10),
                    end_time VARCHAR(10),
                    duration VARCHAR(50),
                    teaching_fee VARCHAR(100),
                    timeliness VARCHAR(255),
                    objectives TEXT,
                    feedback TEXT,
                    document_needed TEXT,
                    makeup_class TEXT,
                    additional_info TEXT,
                    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
                    INDEX idx_tutor_id (tutor_id),
                    INDEX idx_teaching_date (teaching_date)
                )
            `);

            // 2. Insert report
            const [result] = await connection.execute(
                `INSERT INTO tutor_reports (
                    tutor_id, tutor_name, tutor_nickname, student_id, student_nickname,
                    level, subject, teaching_date, start_time, end_time, duration,
                    teaching_fee, timeliness, objectives, feedback, document_needed,
                    makeup_class, additional_info
                ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
                [
                    tutorId, tutorName, tutorNickname, studentId, studentNickname,
                    level, subject, teachingDate, startTime, endTime, duration,
                    teachingFee, timeliness, objectives, feedback, documentNeeded,
                    makeupClass, additionalInfo
                ]
            );

            // 3. Deduct hours from student subjects
            // Parse duration (e.g., "1 ชั่วโมง 30 นาที" or "2 ชั่วโมง")
            let durationValue = 0;
            if (duration && typeof duration === 'string') {
                const hourMatch = duration.match(/(\d+)\s*ชั่วโมง/);
                const minMatch = duration.match(/(\d+)\s*นาที/);

                if (hourMatch) durationValue += parseFloat(hourMatch[1]);
                if (minMatch) durationValue += parseFloat(minMatch[1]) / 60;
            }

            console.log(`Parsed duration for deduction: ${durationValue} hours`);

            if (durationValue > 0 && studentId && studentId !== '-') {
                // Handle multiple student IDs (comma separated)
                const ids = studentId.split(',').map((id: string) => id.trim());

                for (const sid of ids) {
                    console.log(`Deducting ${durationValue} hours from student: ${sid}, subject: ${subject}`);
                    // Find the matching subject and update remaining_hours
                    // We match by keystudentID AND subject_name
                    await connection.execute(
                        'UPDATE subjects SET remaining_hours = remaining_hours - ? WHERE keystudentID = ? AND subject_name = ?',
                        [durationValue, sid, subject]
                    );
                }
            }

            await connection.commit();

            return NextResponse.json({
                ok: true,
                message: 'Report saved and hours deducted successfully',
                reportId: (result as any).insertId
            });

        } catch (error) {
            await connection.rollback();
            throw error;
        } finally {
            connection.release();
        }

    } catch (error) {
        console.error('Error saving report:', error);
        return NextResponse.json(
            { ok: false, error: 'Failed to save report' },
            { status: 500 }
        );
    }
}
