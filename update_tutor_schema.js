const mysql = require('mysql2/promise');

async function updateTutorSchema() {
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

        // 1. Add new columns to tutors table
        console.log("Adding new columns to tutors table...");

        // Add idtutor column (will replace username for login)
        try {
            await connection.execute(`ALTER TABLE tutors ADD COLUMN idtutor VARCHAR(255) UNIQUE AFTER id`);
            console.log("Added 'idtutor' column.");
        } catch (error) {
            if (error.code === 'ER_DUP_FIELDNAME') {
                console.log("'idtutor' column already exists.");
            } else {
                throw error;
            }
        }

        // Add nickname column
        try {
            await connection.execute(`ALTER TABLE tutors ADD COLUMN nickname VARCHAR(255) AFTER full_name`);
            console.log("Added 'nickname' column.");
        } catch (error) {
            if (error.code === 'ER_DUP_FIELDNAME') {
                console.log("'nickname' column already exists.");
            } else {
                throw error;
            }
        }

        // Add age column
        try {
            await connection.execute(`ALTER TABLE tutors ADD COLUMN age INT AFTER nickname`);
            console.log("Added 'age' column.");
        } catch (error) {
            if (error.code === 'ER_DUP_FIELDNAME') {
                console.log("'age' column already exists.");
            } else {
                throw error;
            }
        }

        // Add profile_picture column
        try {
            await connection.execute(`ALTER TABLE tutors ADD COLUMN profile_picture TEXT AFTER subjects_taught`);
            console.log("Added 'profile_picture' column.");
        } catch (error) {
            if (error.code === 'ER_DUP_FIELDNAME') {
                console.log("'profile_picture' column already exists.");
            } else {
                throw error;
            }
        }

        // 2. Migrate existing data: copy username to idtutor
        console.log("Migrating existing data...");
        await connection.execute(`UPDATE tutors SET idtutor = username WHERE idtutor IS NULL`);
        console.log("Migrated username to idtutor for existing records.");

        // 3. Make idtutor NOT NULL after migration
        try {
            await connection.execute(`ALTER TABLE tutors MODIFY COLUMN idtutor VARCHAR(255) UNIQUE NOT NULL`);
            console.log("Set 'idtutor' to NOT NULL.");
        } catch (error) {
            console.log("Note: Could not set idtutor to NOT NULL (may already be set):", error.message);
        }

        console.log("\n✅ Tutor schema update completed successfully!");
        console.log("\nNew schema:");
        console.log("- idtutor (VARCHAR, UNIQUE, NOT NULL) - รหัสติวเตอร์สำหรับล็อคอิน");
        console.log("- full_name (VARCHAR, NOT NULL) - ชื่อจริง");
        console.log("- nickname (VARCHAR) - ชื่อเล่น");
        console.log("- age (INT) - อายุ");
        console.log("- subjects_taught (TEXT) - วิชาที่สอน");
        console.log("- profile_picture (TEXT) - รูปโปรไฟล์");

    } catch (error) {
        console.error("❌ Schema update failed:", error);
    } finally {
        if (connection) await connection.end();
    }
}

updateTutorSchema();
