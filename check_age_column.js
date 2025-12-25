const mysql = require('mysql2/promise');

const dbConfig = {
    host: "localhost",
    user: "root",
    password: "akd1234",
    database: "tutor_db",
};

async function checkColumn() {
    const conn = await mysql.createConnection(dbConfig);
    try {
        const [rows] = await conn.execute("SHOW COLUMNS FROM students LIKE 'age'");
        console.log(JSON.stringify(rows, null, 2));
    } catch (error) {
        console.error("Error:", error);
    } finally {
        await conn.end();
    }
}

checkColumn();
