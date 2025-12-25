const mysql = require('mysql2/promise');

async function updateSchema() {
    const config = {
        host: "localhost",
        user: "root",
        password: "akd1234",
        database: "tutor_db",
    };

    let connection;
    try {
        connection = await mysql.createConnection(config);
        console.log("Connected to database.");

        // 1. Create attendance table
        await connection.execute(`
      CREATE TABLE IF NOT EXISTS attendance (
        id INT AUTO_INCREMENT PRIMARY KEY,
        subject_id INT NOT NULL,
        date DATE NOT NULL,
        status VARCHAR(50) DEFAULT 'present',
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        INDEX idx_subject_date (subject_id, date)
      )
    `);
        console.log("Checked/Created 'attendance' table.");


        // 2. Add status column to subjects if not exists
        const [columns] = await connection.execute(`SHOW COLUMNS FROM subjects LIKE 'status'`);
        if (columns.length === 0) {
            await connection.execute(`ALTER TABLE subjects ADD COLUMN status VARCHAR(50) DEFAULT 'active'`);
            console.log("Added 'status' column to 'subjects' table.");
        } else {
            console.log("'status' column already exists in 'subjects' table.");
        }

        // 3. Create tutors table
        await connection.execute(`
            CREATE TABLE IF NOT EXISTS tutors (
                id INT AUTO_INCREMENT PRIMARY KEY,
                username VARCHAR(255) UNIQUE NOT NULL,
                password VARCHAR(255) NOT NULL,
                full_name VARCHAR(255) NOT NULL,
                email VARCHAR(255),
                phone VARCHAR(50),
                subjects_taught TEXT,
                status VARCHAR(50) DEFAULT 'pending',
                created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
            )
        `);
        console.log("Checked/Created 'tutors' table.");

        // 4. Create tutor_availability table
        await connection.execute(`
            CREATE TABLE IF NOT EXISTS tutor_availability (
                id INT AUTO_INCREMENT PRIMARY KEY,
                tutor_id INT NOT NULL,
                day_of_week VARCHAR(50) NOT NULL,
                start_time TIME NOT NULL,
                end_time TIME NOT NULL,
                FOREIGN KEY (tutor_id) REFERENCES tutors(id) ON DELETE CASCADE
            )
        `);
        console.log("Checked/Created 'tutor_availability' table.");

    } catch (error) {
        console.error("Schema update failed:", error);
    } finally {
        if (connection) await connection.end();
    }
}

updateSchema();
