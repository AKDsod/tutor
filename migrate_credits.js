const mysql = require('mysql2/promise');

async function migrate() {
    const connection = await mysql.createConnection({
        host: 'localhost',
        user: 'root',
        password: 'akd1234',
        database: 'tutor_db'
    });

    console.log('Connected to database.');

    try {
        // 1. Add remaining_hours column if it doesn't exist
        const [columns] = await connection.query('SHOW COLUMNS FROM subjects LIKE "remaining_hours"');
        if (columns.length === 0) {
            console.log('Adding remaining_hours column...');
            await connection.query('ALTER TABLE subjects ADD COLUMN remaining_hours DECIMAL(10, 2) DEFAULT 0 AFTER price');
            console.log('Column added.');
        } else {
            console.log('remaining_hours column already exists.');
        }

        // 2. Initialize remaining_hours for existing subjects
        console.log('Initializing remaining_hours for existing subjects...');

        // Update based on continuity
        await connection.query('UPDATE subjects SET remaining_hours = 12 WHERE continuity = "ครึ่งเทอม" AND (remaining_hours IS NULL OR remaining_hours = 0)');
        await connection.query('UPDATE subjects SET remaining_hours = 24 WHERE continuity = "เต็มเทอม" AND (remaining_hours IS NULL OR remaining_hours = 0)');

        // Update based on totalHours if provided and still 0
        const [rows] = await connection.query('SELECT id, totalHours FROM subjects WHERE remaining_hours = 0 AND totalHours IS NOT NULL AND totalHours != ""');
        for (const row of rows) {
            const hours = parseFloat(row.totalHours);
            if (!isNaN(hours) && hours > 0) {
                await connection.execute('UPDATE subjects SET remaining_hours = ? WHERE id = ?', [hours, row.id]);
            }
        }

        console.log('Migration completed successfully.');
    } catch (error) {
        console.error('Migration failed:', error);
    } finally {
        await connection.end();
    }
}

migrate();
