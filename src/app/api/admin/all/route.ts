import { NextResponse } from "next/server";
import { getDbConnection } from "../../../../lib/db";

export async function GET() {
  try {
    const db = await getDbConnection();

    const [studentsRows] = await db.execute(`SELECT * FROM students ORDER BY created_at DESC`);
    const [subjectsRows] = await db.execute(`SELECT * FROM subjects ORDER BY id DESC`);
    const [surveysRows] = await db.execute(`SELECT * FROM surveys ORDER BY id DESC`);

    const students: any[] = Array.isArray(studentsRows) ? studentsRows as any[] : [];
    const subjects: any[] = Array.isArray(subjectsRows) ? subjectsRows as any[] : [];
    const surveys: any[] = Array.isArray(surveysRows) ? surveysRows as any[] : [];

    const subjectMap: Record<string, any[]> = {};
    for (const s of subjects) {
      if (!subjectMap[s.keystudentID]) subjectMap[s.keystudentID] = [];
      subjectMap[s.keystudentID].push(s);
    }

    const surveyMap: Record<string, any[]> = {};
    for (const sv of surveys) {
      if (!surveyMap[sv.keystudentID]) surveyMap[sv.keystudentID] = [];
      surveyMap[sv.keystudentID].push(sv);
    }

    const result = students.map((stu: any) => {
      const stuSubjects = subjectMap[stu.keystudentID] || [];
      const stuSurveys = surveyMap[stu.keystudentID] || [];

      // ถ้าใช้ total_fee/paid_fee ใน students ให้ใช้เลย, ถ้าไม่มีก็คำนวณจาก subjects (ถ้ามี fee)
      const totalFee = Number(stu.total_fee || stuSubjects.reduce((acc: number, x: any) => acc + (Number(x.fee || 0)), 0));
      const paidFee = Number(stu.paid_fee || stuSubjects.reduce((acc: number, x: any) => acc + (Number(x.paid || 0)), 0));

      return {
        ...stu,
        subjects: stuSubjects,
        surveys: stuSurveys,
        total_fee: totalFee,
        paid_fee: paidFee,
        status: stu.status || "pending",
        payment_status: stu.payment_status || (paidFee >= totalFee && totalFee > 0 ? "paid" : "unpaid"),
      };
    });

    // await db.end();
    return NextResponse.json(result);
  } catch (err: any) {
    console.error(err);
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}
