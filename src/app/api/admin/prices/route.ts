import { NextResponse } from "next/server";
import { getDbConnection } from "../../../../lib/db";

export async function GET() {
    try {
        const conn = await getDbConnection();
        const [fixed] = await conn.execute("SELECT * FROM tutorprices_fixed");
        const [hourly] = await conn.execute("SELECT * FROM tutorprices_hourly");
        // await conn.end();
        return NextResponse.json({ fixed, hourly });
    } catch (error: any) {
        return NextResponse.json({ error: error.message }, { status: 500 });
    }
}

export async function POST(req: Request) {
    try {
        const { table, data } = await req.json();
        const conn = await getDbConnection();

        if (table === "fixed") {
            await conn.execute(
                "INSERT INTO tutorprices_fixed (ClassroomKey, CourseType, Price, Unit, Notes) VALUES (?, ?, ?, ?, ?)",
                [data.ClassroomKey, data.CourseType, data.Price, data.Unit, data.Notes || ""]
            );
        } else if (table === "hourly") {
            await conn.execute(
                "INSERT INTO tutorprices_hourly (ClassroomKey, GroupType, Price, Unit, Notes) VALUES (?, ?, ?, ?, ?)",
                [data.ClassroomKey, data.GroupType, data.Price, data.Unit, data.Notes || ""]
            );
        }

        // await conn.end();
        return NextResponse.json({ success: true });
    } catch (error: any) {
        return NextResponse.json({ error: error.message }, { status: 500 });
    }
}

export async function PUT(req: Request) {
    try {
        const { table, id, data } = await req.json();
        const conn = await getDbConnection();

        if (table === "fixed") {
            await conn.execute(
                "UPDATE tutorprices_fixed SET ClassroomKey=?, CourseType=?, Price=?, Unit=?, Notes=? WHERE id=?",
                [data.ClassroomKey, data.CourseType, data.Price, data.Unit, data.Notes, id]
            );
        } else if (table === "hourly") {
            await conn.execute(
                "UPDATE tutorprices_hourly SET ClassroomKey=?, GroupType=?, Price=?, Unit=?, Notes=? WHERE id=?",
                [data.ClassroomKey, data.GroupType, data.Price, data.Unit, data.Notes, id]
            );
        }

        // await conn.end();
        return NextResponse.json({ success: true });
    } catch (error: any) {
        return NextResponse.json({ error: error.message }, { status: 500 });
    }
}

export async function DELETE(req: Request) {
    try {
        const { table, id } = await req.json();
        const conn = await getDbConnection();

        if (table === "fixed") {
            await conn.execute("DELETE FROM tutorprices_fixed WHERE id=?", [id]);
        } else if (table === "hourly") {
            await conn.execute("DELETE FROM tutorprices_hourly WHERE id=?", [id]);
        }

        // await conn.end();
        return NextResponse.json({ success: true });
    } catch (error: any) {
        return NextResponse.json({ error: error.message }, { status: 500 });
    }
}
