import { databaseConnection } from '../../config/dbconnection.js';

const db = databaseConnection();

const allowedStatus = ['PRESENT', 'ABSENT', 'LATE'];

export const markAttendance = async (data) => {
    const {
        class_id,
        attendance_date = new Date().toISOString().split('T')[0],
        records
    } = data;

    if (!class_id) {
        throw new Error('class_id is required');
    }

    const [cls] = await db.execute('SELECT id FROM classes WHERE id = ?', [class_id]);
    if (cls.length === 0) {
        throw new Error('Class Not Found');
    }

    // Support both single record and bulk array
    const list = Array.isArray(records)
        ? records
        : [{ student_id: data.student_id, status: data.status, remarks: data.remarks }];

    if (list.length === 0) {
        throw new Error('Attendance records are required');
    }

    for (const item of list) {
        if (!item.student_id || !item.status) {
            throw new Error('student_id and status are required for each record');
        }
        if (!allowedStatus.includes(item.status)) {
            throw new Error('Invalid status. Use PRESENT, ABSENT, or LATE');
        }

        const [student] = await db.execute('SELECT id FROM students WHERE id = ?', [item.student_id]);
        if (student.length === 0) {
            throw new Error(`Student Not Found (id: ${item.student_id})`);
        }

        await db.execute(
            `INSERT INTO attendance (student_id, class_id, attendance_date, status, remarks)
            VALUES (?, ?, ?, ?, ?)
            ON DUPLICATE KEY UPDATE status = VALUES(status), remarks = VALUES(remarks)`,
            [item.student_id, class_id, attendance_date, item.status, item.remarks || null]
        );
    }

    return {
        class_id: Number(class_id),
        attendance_date,
        marked_count: list.length
    };
};

export const getClassStudentsForAttendance = async (classId) => {
    const [cls] = await db.execute('SELECT id FROM classes WHERE id = ?', [classId]);
    if (cls.length === 0) {
        throw new Error('Class Not Found');
    }

    const [rows] = await db.execute(
        `SELECT id, student_number, full_name
        FROM students
        WHERE class_id = ? AND status = 'ACTIVE'
        ORDER BY full_name ASC`,
        [classId]
    );
    return rows;
};

export const getAttendanceByClass = async (classId, date) => {
    const [cls] = await db.execute('SELECT id FROM classes WHERE id = ?', [classId]);
    if (cls.length === 0) {
        throw new Error('Class Not Found');
    }

    if (date) {
        const [rows] = await db.execute(
            `SELECT attendance.*, students.student_number, students.full_name
            FROM attendance
            JOIN students ON attendance.student_id = students.id
            WHERE attendance.class_id = ? AND attendance.attendance_date = ?
            ORDER BY students.full_name ASC`,
            [classId, date]
        );
        return rows;
    }

    const [rows] = await db.execute(
        `SELECT attendance.*, students.student_number, students.full_name
        FROM attendance
        JOIN students ON attendance.student_id = students.id
        WHERE attendance.class_id = ?
        ORDER BY attendance.attendance_date DESC, students.full_name ASC`,
        [classId]
    );
    return rows;
};

export const getAttendanceByStudent = async (studentId) => {
    const [student] = await db.execute('SELECT id FROM students WHERE id = ?', [studentId]);
    if (student.length === 0) {
        throw new Error('Student Not Found');
    }

    const [rows] = await db.execute(
        `SELECT attendance.*, classes.class_name, classes.section
        FROM attendance
        JOIN classes ON attendance.class_id = classes.id
        WHERE attendance.student_id = ?
        ORDER BY attendance.attendance_date DESC`,
        [studentId]
    );
    return rows;
};

export const updateAttendance = async (id, data) => {
    const [existing] = await db.execute('SELECT * FROM attendance WHERE id = ?', [id]);
    if (existing.length === 0) {
        throw new Error('Attendance Record Not Found');
    }

    const status = data.status || existing[0].status;
    const remarks = data.remarks !== undefined ? data.remarks : existing[0].remarks;

    if (!allowedStatus.includes(status)) {
        throw new Error('Invalid status. Use PRESENT, ABSENT, or LATE');
    }

    await db.execute(
        'UPDATE attendance SET status = ?, remarks = ? WHERE id = ?',
        [status, remarks, id]
    );

    return {
        id: Number(id),
        status,
        remarks
    };
};

export const deleteAttendance = async (id) => {
    const [existing] = await db.execute('SELECT id FROM attendance WHERE id = ?', [id]);
    if (existing.length === 0) {
        throw new Error('Attendance Record Not Found');
    }

    await db.execute('DELETE FROM attendance WHERE id = ?', [id]);
    return { message: 'Attendance record deleted successfully' };
};

// Total Attendance Reports
export const getTotalAttendanceByStudent = async (studentId) => {
    const [student] = await db.execute(
        'SELECT id, student_number, full_name FROM students WHERE id = ?',
        [studentId]
    );
    if (student.length === 0) {
        throw new Error('Student Not Found');
    }

    const [rows] = await db.execute(
        `SELECT
            COUNT(*) AS total_classes,
            COALESCE(SUM(CASE WHEN status = 'PRESENT' THEN 1 ELSE 0 END), 0) AS present_count,
            COALESCE(SUM(CASE WHEN status = 'ABSENT' THEN 1 ELSE 0 END), 0) AS absent_count,
            COALESCE(SUM(CASE WHEN status = 'LATE' THEN 1 ELSE 0 END), 0) AS late_count
        FROM attendance
        WHERE student_id = ?`,
        [studentId]
    );

    const summary = rows[0];
    const total = Number(summary.total_classes);
    const present = Number(summary.present_count);
    const percentage = total > 0 ? Number(((present / total) * 100).toFixed(2)) : 0;

    return {
        student: student[0],
        total_classes: total,
        present_count: present,
        absent_count: Number(summary.absent_count),
        late_count: Number(summary.late_count),
        attendance_percentage: percentage
    };
};

export const getTotalAttendanceByClass = async (classId) => {
    const [cls] = await db.execute(
        'SELECT id, class_name, semester, section FROM classes WHERE id = ?',
        [classId]
    );
    if (cls.length === 0) {
        throw new Error('Class Not Found');
    }

    const [rows] = await db.execute(
        `SELECT
            students.id AS student_id,
            students.student_number,
            students.full_name,
            COUNT(attendance.id) AS total_classes,
            COALESCE(SUM(CASE WHEN attendance.status = 'PRESENT' THEN 1 ELSE 0 END), 0) AS present_count,
            COALESCE(SUM(CASE WHEN attendance.status = 'ABSENT' THEN 1 ELSE 0 END), 0) AS absent_count,
            COALESCE(SUM(CASE WHEN attendance.status = 'LATE' THEN 1 ELSE 0 END), 0) AS late_count
        FROM students
        LEFT JOIN attendance
            ON students.id = attendance.student_id AND attendance.class_id = ?
        WHERE students.class_id = ?
        GROUP BY students.id, students.student_number, students.full_name
        ORDER BY students.full_name ASC`,
        [classId, classId]
    );

    const students = rows.map((row) => {
        const total = Number(row.total_classes);
        const present = Number(row.present_count);
        return {
            student_id: row.student_id,
            student_number: row.student_number,
            full_name: row.full_name,
            total_classes: total,
            present_count: present,
            absent_count: Number(row.absent_count),
            late_count: Number(row.late_count),
            attendance_percentage: total > 0 ? Number(((present / total) * 100).toFixed(2)) : 0
        };
    });

    return {
        class: cls[0],
        students
    };
};

