
const mysql = require('mysql2/promise');

async function checkTutors() {
    try {
        const conn = await mysql.createConnection({
            host: "localhost",
            user: "root",
            password: "akd1234",
            database: "tutor_db",
        });

        const [columns] = await conn.execute(`SHOW COLUMNS FROM tutors`);
        console.log("Columns:", columns.map(c => c.Field));

        const [rows] = await conn.execute(`SELECT * FROM tutors LIMIT 3`);
        console.log("Sample Data:", JSON.stringify(rows, null, 2));

        await conn.end();
    } catch (error) {
        console.error("Error:", error);
    }
}

checkTutors();
