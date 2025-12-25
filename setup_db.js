const mysql = require('mysql2/promise');

async function run() {
    try {
        const conn = await mysql.createConnection({
            host: "localhost",
            user: "root",
            password: "akd1234",
            database: "tutor_db",
        });

        const [columns] = await conn.execute(`SHOW COLUMNS FROM students LIKE 'password'`);

        if (Array.isArray(columns) && columns.length === 0) {
            await conn.execute(`ALTER TABLE students ADD COLUMN password VARCHAR(255) NULL`);
            console.log("Added password column to students table");
        } else {
            console.log("Password column already exists");
        }
        await conn.end();
    } catch (error) {
        console.error("Error:", error.message);
    }
}

run();
