const mysql = require('mysql2/promise');

async function updateProfilePictureColumn() {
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

        // Change profile_picture column from TEXT to LONGTEXT to support base64 images
        console.log("Updating profile_picture column to LONGTEXT...");
        await connection.execute(`ALTER TABLE tutors MODIFY COLUMN profile_picture LONGTEXT`);
        console.log("✅ Successfully updated profile_picture column to LONGTEXT");
        console.log("Now the column can store large base64 encoded images.");

    } catch (error) {
        console.error("❌ Update failed:", error);
    } finally {
        if (connection) await connection.end();
    }
}

updateProfilePictureColumn();
