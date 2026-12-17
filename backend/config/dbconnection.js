import mysql2 from 'mysql2/promise';
import dotenv from 'dotenv';

dotenv.config();

let pool;

const databaseConnection = () => {
    if (!pool) {
        pool = mysql2.createPool({
            host: process.env.HOST,
            user: process.env.DB_USER,
            password: process.env.PASSWORD,
            database: process.env.DATABASE_NAME,
            port: process.env.DATABASE_PORT,
            waitForConnections: true,
            connectionLimit: 10,
            queueLimit: 0,
            allowPublicKeyRetrieval: true
        });
        console.log('db connected');
    }
    return pool;
};

export { databaseConnection };
