import { databaseConnection } from '../../config/dbconnection.js';

const db = databaseConnection();

export const createCourse = async (data) => {
    const { course_name, course_code, department_id, duration_year } = data;

    if (!course_name || !course_code || !department_id || !duration_year) {
        throw new Error('course_name, course_code, department_id, and duration_year are required');
    }

    const [dept] = await db.execute('SELECT id FROM departments WHERE id = ?', [department_id]);
    if (dept.length === 0) {
        throw new Error('Department Not Found');
    }

    const [existing] = await db.execute(
        'SELECT id FROM courses WHERE course_code = ?',
        [course_code]
    );
    if (existing.length > 0) {
        throw new Error('Course code already exists');
    }

    const [result] = await db.execute(
        'INSERT INTO courses (course_name, course_code, department_id, duration_year) VALUES (?, ?, ?, ?)',
        [course_name, course_code, department_id, duration_year]
    );

    return {
        id: result.insertId,
        course_name,
        course_code,
        department_id,
        duration_year
    };
};

export const getAllCourses = async () => {
    const [rows] = await db.execute(
        `SELECT courses.*, departments.department_name, departments.department_code
        FROM courses
        JOIN departments ON courses.department_id = departments.id
        ORDER BY courses.id DESC`
    );
    return rows;
};

export const getCourseById = async (id) => {
    const [rows] = await db.execute(
        `SELECT courses.*, departments.department_name, departments.department_code
        FROM courses
        JOIN departments ON courses.department_id = departments.id
        WHERE courses.id = ?`,
        [id]
    );
    if (rows.length === 0) {
        throw new Error('Course Not Found');
    }
    return rows[0];
};

export const updateCourse = async (id, data) => {
    const [existing] = await db.execute('SELECT * FROM courses WHERE id = ?', [id]);
    if (existing.length === 0) {
        throw new Error('Course Not Found');
    }

    const old = existing[0];
    const course_name = data.course_name || old.course_name;
    const course_code = data.course_code || old.course_code;
    const department_id = data.department_id || old.department_id;
    const duration_year = data.duration_year || old.duration_year;

    const [dept] = await db.execute('SELECT id FROM departments WHERE id = ?', [department_id]);
    if (dept.length === 0) {
        throw new Error('Department Not Found');
    }

    await db.execute(
        'UPDATE courses SET course_name = ?, course_code = ?, department_id = ?, duration_year = ? WHERE id = ?',
        [course_name, course_code, department_id, duration_year, id]
    );

    return {
        id: Number(id),
        course_name,
        course_code,
        department_id,
        duration_year
    };
};

export const deleteCourse = async (id) => {
    const [existing] = await db.execute('SELECT id FROM courses WHERE id = ?', [id]);
    if (existing.length === 0) {
        throw new Error('Course Not Found');
    }

    await db.execute('DELETE FROM courses WHERE id = ?', [id]);
    return { message: 'Course deleted successfully' };
};

