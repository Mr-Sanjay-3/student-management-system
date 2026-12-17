import { databaseConnection } from '../../config/dbconnection.js';

const db = databaseConnection();

export const getStudentProfile = async (studentId) => {
    const [student] = await db.execute('SELECT id FROM students WHERE id = ?', [studentId]);
    if (student.length === 0) {
        throw new Error('Student Not Found');
    }

    const [rows] = await db.execute(
        `SELECT students.id AS student_id,
                students.student_number,
                students.full_name,
                students.email,
                students.phone,
                students.admission_date,
                students.status,
                courses.course_name,
                courses.course_code,
                departments.department_name,
                classes.class_name,
                classes.semester,
                classes.section,
                student_profiles.date_of_birth,
                student_profiles.gender,
                student_profiles.address,
                student_profiles.city,
                student_profiles.state,
                student_profiles.blood_group,
                student_profiles.guardian_name,
                student_profiles.guardian_phone,
                student_profiles.updated_at
        FROM students
        JOIN courses ON students.course_id = courses.id
        JOIN departments ON courses.department_id = departments.id
        LEFT JOIN classes ON students.class_id = classes.id
        LEFT JOIN student_profiles ON students.id = student_profiles.student_id
        WHERE students.id = ?`,
        [studentId]
    );

    return rows[0];
};

export const saveStudentProfile = async (studentId, data) => {
    const [student] = await db.execute('SELECT id FROM students WHERE id = ?', [studentId]);
    if (student.length === 0) {
        throw new Error('Student Not Found');
    }

    const [existing] = await db.execute(
        'SELECT * FROM student_profiles WHERE student_id = ?',
        [studentId]
    );

    if (existing.length === 0) {
        const {
            date_of_birth = null,
            gender = null,
            address = null,
            city = null,
            state = null,
            blood_group = null,
            guardian_name = null,
            guardian_phone = null
        } = data;

        await db.execute(
            `INSERT INTO student_profiles (
                student_id, date_of_birth, gender, address, city, state, blood_group, guardian_name, guardian_phone
            ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
            [
                studentId,
                date_of_birth,
                gender,
                address,
                city,
                state,
                blood_group,
                guardian_name,
                guardian_phone
            ]
        );
    } else {
        const old = existing[0];
        const date_of_birth = data.date_of_birth !== undefined ? data.date_of_birth : old.date_of_birth;
        const gender = data.gender !== undefined ? data.gender : old.gender;
        const address = data.address !== undefined ? data.address : old.address;
        const city = data.city !== undefined ? data.city : old.city;
        const state = data.state !== undefined ? data.state : old.state;
        const blood_group = data.blood_group !== undefined ? data.blood_group : old.blood_group;
        const guardian_name = data.guardian_name !== undefined ? data.guardian_name : old.guardian_name;
        const guardian_phone = data.guardian_phone !== undefined ? data.guardian_phone : old.guardian_phone;

        await db.execute(
            `UPDATE student_profiles
            SET date_of_birth = ?,
                gender = ?,
                address = ?,
                city = ?,
                state = ?,
                blood_group = ?,
                guardian_name = ?,
                guardian_phone = ?
            WHERE student_id = ?`,
            [
                date_of_birth,
                gender,
                address,
                city,
                state,
                blood_group,
                guardian_name,
                guardian_phone,
                studentId
            ]
        );
    }

    return await getStudentProfile(studentId);
};

