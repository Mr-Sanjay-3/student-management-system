import { databaseConnection } from '../../config/dbconnection.js';

const db = databaseConnection();

export const createClass = async (data) => {
    const { class_name, course_id, semester, section = 'A', academic_year = null } = data;

    if (!class_name || !course_id || !semester) {
        throw new Error('class_name, course_id, and semester are required');
    }

    const [course] = await db.execute('SELECT id FROM courses WHERE id = ?', [course_id]);
    if (course.length === 0) {
        throw new Error('Course Not Found');
    }

    const [result] = await db.execute(
        'INSERT INTO classes (class_name, course_id, semester, section, academic_year) VALUES (?, ?, ?, ?, ?)',
        [class_name, course_id, semester, section, academic_year]
    );

    return {
        id: result.insertId,
        class_name,
        course_id,
        semester,
        section,
        academic_year
    };
};

export const getAllClasses = async () => {
    const [rows] = await db.execute(
        `SELECT classes.*, courses.course_name, courses.course_code
        FROM classes
        JOIN courses ON classes.course_id = courses.id
        ORDER BY classes.id DESC`
    );
    return rows;
};

export const getClassById = async (id) => {
    const [rows] = await db.execute(
        `SELECT classes.*, courses.course_name, courses.course_code
        FROM classes
        JOIN courses ON classes.course_id = courses.id
        WHERE classes.id = ?`,
        [id]
    );
    if (rows.length === 0) {
        throw new Error('Class Not Found');
    }
    return rows[0];
};

export const updateClass = async (id, data) => {
    const [existing] = await db.execute('SELECT * FROM classes WHERE id = ?', [id]);
    if (existing.length === 0) {
        throw new Error('Class Not Found');
    }

    const old = existing[0];
    const class_name = data.class_name || old.class_name;
    const course_id = data.course_id || old.course_id;
    const semester = data.semester || old.semester;
    const section = data.section || old.section;
    const academic_year = data.academic_year !== undefined ? data.academic_year : old.academic_year;

    const [course] = await db.execute('SELECT id FROM courses WHERE id = ?', [course_id]);
    if (course.length === 0) {
        throw new Error('Course Not Found');
    }

    await db.execute(
        'UPDATE classes SET class_name = ?, course_id = ?, semester = ?, section = ?, academic_year = ? WHERE id = ?',
        [class_name, course_id, semester, section, academic_year, id]
    );

    return {
        id: Number(id),
        class_name,
        course_id,
        semester,
        section,
        academic_year
    };
};

export const deleteClass = async (id) => {
    const [existing] = await db.execute('SELECT id FROM classes WHERE id = ?', [id]);
    if (existing.length === 0) {
        throw new Error('Class Not Found');
    }

    await db.execute('DELETE FROM classes WHERE id = ?', [id]);
    return { message: 'Class deleted successfully' };
};

