import { NextResponse } from 'next/server';
import { getDbConnection, SubjectSchedule, DashboardData } from '../../../../lib/db';
import { RowDataPacket } from 'mysql2';

export const dynamic = 'force-dynamic';

export async function GET(request: Request) {
    try {
        const connection = await getDbConnection();

        // 1. Stats
        const [statsResult] = await connection.query<RowDataPacket[]>(`
      SELECT 
        (SELECT COUNT(id) FROM subjects) AS totalSubjects,
        (SELECT COUNT(keystudentID) FROM students WHERE studentscol = 'confirmed') AS totalConfirmedStudents,
        (
            SELECT COUNT(s.id)
            FROM subjects s
            JOIN students st ON s.keystudentID = st.keystudentID 
            WHERE st.payment_status = 'paid'
        ) AS paidSubjects,
        (
            SELECT COUNT(s.id)
            FROM subjects s
            JOIN students st ON s.keystudentID = st.keystudentID 
            WHERE st.payment_status = 'unpaid'
        ) AS unpaidSubjects;
    `);
        const stats = statsResult[0];

        // 2. Schedule
        let scheduleQuery = `
      SELECT 
        s.id, s.subject_name, s.tutor_name, s.schedule, s.time, s.duration, 
        s.group_type, s.course_type,
        st.nickname, st.phone, st.payment_status
      FROM subjects s
      JOIN students st ON s.keystudentID = st.keystudentID
      ORDER BY s.time;
    `;

        const [scheduleResult] = await connection.query<RowDataPacket[]>(scheduleQuery);
        const rawSubjects: SubjectSchedule[] = scheduleResult as SubjectSchedule[];

        // 3. Unique Subjects
        const [uniqueSubjectsResult] = await connection.query<RowDataPacket[]>(`
      SELECT DISTINCT TRIM(subject_name) AS subject_name 
      FROM subjects 
      WHERE subject_name IS NOT NULL;
    `);
        const uniqueSubjects = uniqueSubjectsResult
            .map(r => (r as { subject_name: string }).subject_name)
            .filter(n => n !== null);

        // Process Schedule
        const processedSubjects: SubjectSchedule[] = [];
        rawSubjects.forEach(subject => {
            if (subject.schedule) {
                subject.schedule.split(',').map(d => d.trim()).forEach(day => {
                    if (day) processedSubjects.push({ ...subject, schedule: day });
                });
            }
        });

        const dayOrder = ['จันทร์', 'อังคาร', 'พุธ', 'พฤหัสบดี', 'ศุกร์', 'เสาร์', 'อาทิตย์'];
        const scheduleByDay: Record<string, SubjectSchedule[]> = {};
        dayOrder.forEach(d => (scheduleByDay[d] = []));

        processedSubjects.forEach(s => {
            if (scheduleByDay[s.schedule]) scheduleByDay[s.schedule].push(s);
        });

        const data: DashboardData = {
            totalSubjects: stats.totalSubjects || 0,
            totalConfirmedStudents: stats.totalConfirmedStudents || 0,
            paidSubjects: stats.paidSubjects || 0,
            unpaidSubjects: stats.unpaidSubjects || 0,
            scheduleByDay,
            uniqueSubjects
        };

        return NextResponse.json(data);

    } catch (error) {
        console.error('Error fetching tutor dashboard data:', error);
        return NextResponse.json({ error: 'Failed to fetch data' }, { status: 500 });
    }
}
