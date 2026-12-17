import mysql2 from 'mysql2/promise';
import fs from 'fs';
import path from 'path';
import dotenv from 'dotenv';
import { fileURLToPath } from 'url';

dotenv.config();
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

async function ensureColumn(connection, dbName, tableName, columnName, alterSql) {
    const [rows] = await connection.query(
        `SELECT COLUMN_NAME
        FROM INFORMATION_SCHEMA.COLUMNS
        WHERE TABLE_SCHEMA = ? AND TABLE_NAME = ? AND COLUMN_NAME = ?`,
        [dbName, tableName, columnName]
    );

    if (rows.length === 0) {
        await connection.query(alterSql);
        console.log(`Added missing column ${tableName}.${columnName}`);
    }
}

async function initDatabase() {
    const dbName = process.env.DATABASE_NAME || 'college_management_system';
    const connection = await mysql2.createConnection({
        host: process.env.HOST,
        user: process.env.DB_USER,
        password: process.env.PASSWORD,
        port: process.env.DATABASE_PORT,
        allowPublicKeyRetrieval: true
    });

    try {
        const schema = fs.readFileSync(
            path.join(__dirname, 'schema.sql'),
            'utf8'
        );

        const statements = schema
            .split(';')
            .map((sql) => sql.trim())
            .filter((sql) => sql.length > 0);

        for (const sql of statements) {
            await connection.query(sql);
        }

        // Upgrade existing tables if they were created before new columns were added
        await ensureColumn(
            connection,
            dbName,
            'courses',
            'created_at',
            'ALTER TABLE courses ADD COLUMN created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP'
        );
        await ensureColumn(
            connection,
            dbName,
            'students',
            'class_id',
            'ALTER TABLE students ADD COLUMN class_id INT NULL, ADD FOREIGN KEY (class_id) REFERENCES classes(id)'
        );
        await ensureColumn(
            connection,
            dbName,
            'students',
            'status',
            "ALTER TABLE students ADD COLUMN status ENUM('ACTIVE', 'INACTIVE') DEFAULT 'ACTIVE'"
        );
        await ensureColumn(
            connection,
            dbName,
            'students',
            'created_at',
            'ALTER TABLE students ADD COLUMN created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP'
        );

        console.log('Database schema initialized!');
    } finally {
        await connection.end();
    }
}

export { initDatabase };
