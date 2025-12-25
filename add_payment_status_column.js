const mysql = require('mysql2/promise');

const dbConfig = {
    host: "localhost",
    user: "root",
    password: "akd1234",
    database: "tutor_db",
};

async function addColumn() {
    const conn = await mysql.createConnection(dbConfig);
    try {
        console.log("Adding payment_status column to subjects table...");
        await conn.execute(`
            ALTER TABLE subjects 
            ADD COLUMN payment_status VARCHAR(20) DEFAULT 'unpaid';
        `);
        console.log("Column added successfully.");
    } catch (error) {
        if (error.code === 'ER_DUP_FIELDNAME') {
            console.log("Column already exists.");
        } else {
            console.error("Error adding column:", error);
        }
    } finally {
        await conn.end();
    }
}

addColumn();
