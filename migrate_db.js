const mysql = require('mysql2/promise');

const config = {
    host: "localhost",
    user: "root",
    password: "akd1234",
    database: "tutor_db"
};

async function migrate() {
    let connection;
    try {
        connection = await mysql.createConnection(config);
        console.log('Connected to database.');

        // Check if note column exists in tutor_date_availability
        const [columns] = await connection.query('SHOW COLUMNS FROM tutor_date_availability LIKE "note"');
        if (columns.length === 0) {
            console.log('Adding note column to tutor_date_availability...');
            await connection.query('ALTER TABLE tutor_date_availability ADD COLUMN note TEXT');
            console.log('Column added.');
        } else {
            console.log('Note column already exists in tutor_date_availability.');
        }

    } catch (error) {
        console.error('Migration failed:', error);
    } finally {
        if (connection) await connection.end();
    }
}

migrate();
