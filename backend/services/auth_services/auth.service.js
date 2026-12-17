import bcrypt from 'bcrypt';
import jwt from 'jsonwebtoken';
import { databaseConnection } from '../../config/dbconnection.js';

const db = databaseConnection();
const JWT_SECRET = process.env.JWT_SECRET || 'college_management_jwt_secret_2026';

export const registerUser = async (data) => {
    const { full_name, email, password, role = 'STAFF' } = data;

    if (!full_name || !email || !password) {
        throw new Error('full_name, email, and password are required');
    }

    const upperRole = String(role).toUpperCase();
    if (!['ADMIN', 'STAFF'].includes(upperRole)) {
        throw new Error('Role must be ADMIN or STAFF');
    }

    const [existing] = await db.execute('SELECT id FROM users WHERE email = ?', [email]);
    if (existing.length > 0) {
        throw new Error('Email already registered');
    }

    const hashedPassword = await bcrypt.hash(password, 10);

    const [result] = await db.execute(
        'INSERT INTO users (full_name, email, password, role) VALUES (?, ?, ?, ?)',
        [full_name, email, hashedPassword, upperRole]
    );

    return {
        id: result.insertId,
        full_name,
        email,
        role: upperRole
    };
};

export const loginUser = async (data) => {
    const { email, password } = data;

    if (!email || !password) {
        throw new Error('email and password are required');
    }

    const [rows] = await db.execute('SELECT * FROM users WHERE email = ?', [email]);
    if (rows.length === 0) {
        throw new Error('Invalid email or password');
    }

    const user = rows[0];
    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) {
        throw new Error('Invalid email or password');
    }

    const payload = {
        id: user.id,
        full_name: user.full_name,
        email: user.email,
        role: user.role
    };

    const token = jwt.sign(payload, JWT_SECRET, { expiresIn: '1d' });

    return {
        token,
        user: payload
    };
};

export const getAllUsers = async () => {
    const [rows] = await db.execute(
        'SELECT id, full_name, email, role, created_at FROM users ORDER BY id DESC'
    );
    return rows;
};

