import { databaseConnection } from '../../config/dbconnection.js';

const db = databaseConnection();

export const createDepartment = async (data) => {
    const { department_name, department_code } = data;

    if (!department_name || !department_code) {
        throw new Error('department_name and department_code are required');
    }

    const [existing] = await db.execute(
        'SELECT id FROM departments WHERE department_code = ?',
        [department_code]
    );

    if (existing.length > 0) {
        throw new Error('Department code already exists');
    }

    const [result] = await db.execute(
        'INSERT INTO departments (department_name, department_code) VALUES (?, ?)',
        [department_name, department_code]
    );

    return {
        id: result.insertId,
        department_name,
        department_code
    };
};

export const getAllDepartments = async () => {
    const [rows] = await db.execute('SELECT * FROM departments ORDER BY id DESC');
    return rows;
};

export const getDepartmentById = async (id) => {
    const [rows] = await db.execute('SELECT * FROM departments WHERE id = ?', [id]);
    if (rows.length === 0) {
        throw new Error('Department Not Found');
    }
    return rows[0];
};

export const updateDepartment = async (id, data) => {
    const [existing] = await db.execute('SELECT * FROM departments WHERE id = ?', [id]);
    if (existing.length === 0) {
        throw new Error('Department Not Found');
    }

    const department_name = data.department_name || existing[0].department_name;
    const department_code = data.department_code || existing[0].department_code;

    await db.execute(
        'UPDATE departments SET department_name = ?, department_code = ? WHERE id = ?',
        [department_name, department_code, id]
    );

    return {
        id: Number(id),
        department_name,
        department_code
    };
};

export const deleteDepartment = async (id) => {
    const [existing] = await db.execute('SELECT id FROM departments WHERE id = ?', [id]);
    if (existing.length === 0) {
        throw new Error('Department Not Found');
    }

    await db.execute('DELETE FROM departments WHERE id = ?', [id]);
    return { message: 'Department deleted successfully' };
};

