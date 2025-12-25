
import { getDbConnection } from "../../../../lib/db";

export async function POST(req: Request) {
    try {
        const data = await req.json();

        if (!data.keystudentID) {
            return new Response(JSON.stringify({ success: false, message: "Missing Student ID" }), { status: 400 });
        }

        const conn = await getDbConnection();

        await conn.execute(
            `UPDATE students SET
        fullname = ?, nickname = ?, gender = ?, birthday = ?, age = ?,
        phone = ?, lineid = ?, email = ?, classroom = ?, school = ?,
        major = ?, parent_name = ?, relation = ?, parent_phone = ?
       WHERE keystudentID = ?`,
            [
                data.fullname, data.nickname, data.gender, data.birthday, data.age,
                data.phone, data.lineid, data.email, data.classroom, data.school,
                data.major, data.parent_name, data.relation, data.parent_phone,
                data.keystudentID
            ]
        );

        // await conn.end();

        return new Response(JSON.stringify({ success: true }));
    } catch (error: any) {
        console.error("❌ Error updating profile:", error);
        return new Response(JSON.stringify({ success: false, message: error.message }), {
            status: 500,
        });
    }
}
