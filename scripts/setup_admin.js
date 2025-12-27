const mysql = require('mysql2/promise');
// require('dotenv').config({ path: '../.env.local' });

// Config matching src/lib/db.ts
const config = {
    host: process.env.DB_HOST || "localhost",
    user: process.env.DB_USER || "root",
    password: process.env.DB_PASSWORD || "akd1234",
    database: process.env.DB_NAME || "tutor_db",
    waitForConnections: true,
    connectionLimit: 10,
    queueLimit: 0
};

async function setupAdmin() {
    let connection;
    try {
        connection = await mysql.createConnection(config);
        console.log('Connected to database.');

        // Create admins table
        const createTableQuery = `
      CREATE TABLE IF NOT EXISTS admins (
        id INT AUTO_INCREMENT PRIMARY KEY,
        username VARCHAR(255) NOT NULL UNIQUE,
        password VARCHAR(255) NOT NULL,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      )
    `;
        await connection.execute(createTableQuery);
        console.log('Table "admins" created or already exists.');

        // Insert or Update default admin
        const insertAdminQuery = `
      INSERT INTO admins (username, password) 
      VALUES ('admin', 'admin') 
      ON DUPLICATE KEY UPDATE password = 'admin'
    `;
        await connection.execute(insertAdminQuery);
        console.log('Default admin user (admin/admin) ensured.');

    } catch (error) {
        console.error('Error setting up admin table:', error);
    } finally {
        if (connection) await connection.end();
    }
}

setupAdmin();
