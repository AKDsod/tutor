// lib/db.ts
import mysql from 'mysql2/promise';
import { RowDataPacket } from 'mysql2';

// ดึงค่าการเชื่อมต่อจาก Environment Variables

// host: "localhost:3306",
// user: "akara_admin",
// password: "akd1234OM",
// database: "tutor_db",
// host: process.env.DB_HOST || "localhost",
// user: process.env.DB_USER || "root",
// password: process.env.DB_PASSWORD || "akd1234",
// database: process.env.DB_NAME || "tutor_db",
const config = {
  // host: process.env.DB_HOST || "147.50.254.12",
  // user: process.env.DB_USER || "akara_admin",
  // password: process.env.DB_PASSWORD || "akd1234OM",
  // database: process.env.DB_NAME || "tutor_db",
  host: process.env.DB_HOST || "localhost",
  user: process.env.DB_USER || "root",
  password: process.env.DB_PASSWORD || "akd1234",
  database: process.env.DB_NAME || "tutor_db",
  waitForConnections: true,
  connectionLimit: 10,
  queueLimit: 0
};

let pool: mysql.Pool | null = null;

export async function getDbConnection() {
  if (!pool) {
    try {
      const mysqlModule = await import('mysql2/promise');
      pool = mysqlModule.createPool(config);
      console.log('MySQL Connection Pool created successfully.');
    } catch (error) {
      console.error('Failed to create MySQL Connection Pool. Please check .env file:', error);
      throw new Error('Database connection failed.');
    }
  }
  return pool;
}

// Interface สำหรับโครงสร้างข้อมูลตารางเรียน
export interface SubjectSchedule extends RowDataPacket {
  id: number;
  subject_name: string | null;
  tutor_name: string | null;
  schedule: string | null;
  time: string | null;
  duration: string | null;
  group_type: string | null;
  course_type: string | null;
  nickname: string | null;
  phone: string | null;
  payment_status: 'unpaid' | 'paid' | null;
}

// Interface สำหรับผลลัพธ์รวม
export interface DashboardData {
  totalSubjects: number;
  totalConfirmedStudents: number;
  paidSubjects: number;
  unpaidSubjects: number;
  scheduleByDay: Record<string, SubjectSchedule[]>;
  uniqueSubjects: string[];
}