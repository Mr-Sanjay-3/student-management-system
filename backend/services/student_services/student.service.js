import { databaseConnection } from '../../config/dbconnection.js';

const db = databaseConnection();

export const registerStudent = async (data) => {
    const {
        application_id,
        class_id = null,
        admission_date = new Date().toISOString().split('T')[0]
    } = data;

    if (!application_id) {
        throw new Error('application_id is required');
    }

    const [applications] = await db.execute(
        'SELECT * FROM admission_applications WHERE id = ?',
        [application_id]
    );

    if (applications.length === 0) {
        throw new Error('Admission Application Not Found');
    }

    const application = applications[0];

    if (application.status !== 'APPROVED') {
        throw new Error('Admission application must be APPROVED before registration');
    }

    const [existingStudent] = await db.execute(
        'SELECT id FROM students WHERE application_id = ?',
        [application_id]
    );

    if (existingStudent.length > 0) {
        throw new Error('Student is already registered for this application');
    }

    if (class_id) {
        const [classes] = await db.execute('SELECT id FROM classes WHERE id = ?', [class_id]);
        if (classes.length === 0) {
            throw new Error('Class Not Found');
        }
    }

    const studentNumber = `STU${Date.now()}`;

    const [result] = await db.execute(
        `INSERT INTO students (
            student_number,
            application_id,
            course_id,
            class_id,
            full_name,
            email,
            phone,
            admission_date
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
        [
            studentNumber,
            application_id,
            application.course_id,
            class_id,
            application.full_name,
            application.email,
            application.phone,
            admission_date
        ]
    );

    const studentId = result.insertId;

    await db.execute(
        `INSERT INTO student_profiles (
            student_id,
            date_of_birth,
            gender,
            address
        ) VALUES (?, ?, ?, ?)`,
        [
            studentId,
            application.date_of_birth,
            application.gender,
            application.address
        ]
    );

    return {
        id: studentId,
        student_number: studentNumber,
        application_id,
        course_id: application.course_id,
        class_id,
        full_name: application.full_name,
        email: application.email,
        phone: application.phone,
        admission_date,
        status: 'ACTIVE'
    };
};

export const getAllStudents = async () => {
    const [rows] = await db.execute(
        `SELECT students.*,
                courses.course_name,
                courses.course_code,
                departments.department_name,
                classes.class_name,
                classes.section
        FROM students
        JOIN courses ON students.course_id = courses.id
        JOIN departments ON courses.department_id = departments.id
        LEFT JOIN classes ON students.class_id = classes.id
        ORDER BY students.id DESC`
    );
    return rows;
};

export const getStudentById = async (id) => {
    const [rows] = await db.execute(
        `SELECT students.*,
                courses.course_name,
                courses.course_code,
                departments.department_name,
                classes.class_name,
                classes.section
        FROM students
        JOIN courses ON students.course_id = courses.id
        JOIN departments ON courses.department_id = departments.id
        LEFT JOIN classes ON students.class_id = classes.id
        WHERE students.id = ?`,
        [id]
    );

    if (rows.length === 0) {
        throw new Error('Student Not Found');
    }

    return rows[0];
};

export const updateStudent = async (id, data) => {
    const [existing] = await db.execute('SELECT * FROM students WHERE id = ?', [id]);
    if (existing.length === 0) {
        throw new Error('Student Not Found');
    }

    const old = existing[0];
    const full_name = data.full_name || old.full_name;
    const email = data.email || old.email;
    const phone = data.phone !== undefined ? data.phone : old.phone;
    const course_id = data.course_id || old.course_id;
    const class_id = data.class_id !== undefined ? data.class_id : old.class_id;
    const status = data.status || old.status;

    const [courses] = await db.execute('SELECT id FROM courses WHERE id = ?', [course_id]);
    if (courses.length === 0) {
        throw new Error('Course Not Found');
    }

    if (class_id) {
        const [classes] = await db.execute('SELECT id FROM classes WHERE id = ?', [class_id]);
        if (classes.length === 0) {
            throw new Error('Class Not Found');
        }
    }

    await db.execute(
        `UPDATE students
        SET full_name = ?,
            email = ?,
            phone = ?,
            course_id = ?,
            class_id = ?,
            status = ?
        WHERE id = ?`,
        [full_name, email, phone, course_id, class_id, status, id]
    );

    return {
        id: Number(id),
        full_name,
        email,
        phone,
        course_id,
        class_id,
        status
    };
};

export const deleteStudent = async (id) => {
    const [existing] = await db.execute('SELECT id FROM students WHERE id = ?', [id]);
    if (existing.length === 0) {
        throw new Error('Student Not Found');
    }

    await db.execute('DELETE FROM students WHERE id = ?', [id]);
    return { message: 'Student deleted successfully' };
};

