const mysql = require('mysql2/promise');

async function removeUsernameColumn() {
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

        // Remove old username column since we now use idtutor
        console.log("Removing old username column...");
        await connection.execute(`ALTER TABLE tutors DROP COLUMN username`);
        console.log("✅ Successfully removed username column");
        console.log("Now using idtutor as the primary identifier for tutors.");

    } catch (error) {
        if (error.code === 'ER_CANT_DROP_FIELD_OR_KEY') {
            console.log("⚠️ Username column doesn't exist (already removed)");
        } else {
            console.error("❌ Update failed:", error);
        }
    } finally {
        if (connection) await connection.end();
    }
}

removeUsernameColumn();
