const mysql = require('mysql2/promise');

const dbConfig = {
    host: "localhost",
    user: "root",
    password: "akd1234",
    database: "tutor_db",
};

async function modifyColumn() {
    const conn = await mysql.createConnection(dbConfig);
    try {
        console.log("Modifying age column in students table...");
        await conn.execute(`
            ALTER TABLE students 
            MODIFY COLUMN age VARCHAR(100);
        `);
        console.log("Column modified successfully.");
    } catch (error) {
        console.error("Error modifying column:", error);
    } finally {
        await conn.end();
    }
}

modifyColumn();
