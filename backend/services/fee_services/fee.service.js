import { databaseConnection } from '../../config/dbconnection.js';

const db = databaseConnection();

// Fee Structures (course-level fee plans)
export const createFeeStructure = async (data) => {
    const { course_id, fee_title, amount, due_date = null } = data;

    if (!course_id || !fee_title || !amount) {
        throw new Error('course_id, fee_title, and amount are required');
    }

    const [course] = await db.execute('SELECT id FROM courses WHERE id = ?', [course_id]);
    if (course.length === 0) {
        throw new Error('Course Not Found');
    }

    const [result] = await db.execute(
        'INSERT INTO fee_structures (course_id, fee_title, amount, due_date) VALUES (?, ?, ?, ?)',
        [course_id, fee_title, amount, due_date]
    );

    return {
        id: result.insertId,
        course_id,
        fee_title,
        amount,
        due_date
    };
};

export const getAllFeeStructures = async () => {
    const [rows] = await db.execute(
        `SELECT fee_structures.*, courses.course_name, courses.course_code
        FROM fee_structures
        JOIN courses ON fee_structures.course_id = courses.id
        ORDER BY fee_structures.id DESC`
    );
    return rows;
};

export const getFeeStructureById = async (id) => {
    const [rows] = await db.execute(
        `SELECT fee_structures.*, courses.course_name, courses.course_code
        FROM fee_structures
        JOIN courses ON fee_structures.course_id = courses.id
        WHERE fee_structures.id = ?`,
        [id]
    );
    if (rows.length === 0) {
        throw new Error('Fee Structure Not Found');
    }
    return rows[0];
};

export const updateFeeStructure = async (id, data) => {
    const [existing] = await db.execute('SELECT * FROM fee_structures WHERE id = ?', [id]);
    if (existing.length === 0) {
        throw new Error('Fee Structure Not Found');
    }

    const old = existing[0];
    const course_id = data.course_id || old.course_id;
    const fee_title = data.fee_title || old.fee_title;
    const amount = data.amount !== undefined ? data.amount : old.amount;
    const due_date = data.due_date !== undefined ? data.due_date : old.due_date;

    const [course] = await db.execute('SELECT id FROM courses WHERE id = ?', [course_id]);
    if (course.length === 0) {
        throw new Error('Course Not Found');
    }

    await db.execute(
        'UPDATE fee_structures SET course_id = ?, fee_title = ?, amount = ?, due_date = ? WHERE id = ?',
        [course_id, fee_title, amount, due_date, id]
    );

    return {
        id: Number(id),
        course_id,
        fee_title,
        amount,
        due_date
    };
};

export const deleteFeeStructure = async (id) => {
    const [existing] = await db.execute('SELECT id FROM fee_structures WHERE id = ?', [id]);
    if (existing.length === 0) {
        throw new Error('Fee Structure Not Found');
    }

    await db.execute('DELETE FROM fee_structures WHERE id = ?', [id]);
    return { message: 'Fee structure deleted successfully' };
};

// Student Fees (fees assigned to individual students)
export const assignFeeToStudent = async (data) => {
    const { student_id, fee_structure_id = null } = data;
    let { fee_title, total_amount, due_date = null } = data;

    if (!student_id) {
        throw new Error('student_id is required');
    }

    const [student] = await db.execute('SELECT id FROM students WHERE id = ?', [student_id]);
    if (student.length === 0) {
        throw new Error('Student Not Found');
    }

    if (fee_structure_id) {
        const [structures] = await db.execute(
            'SELECT * FROM fee_structures WHERE id = ?',
            [fee_structure_id]
        );
        if (structures.length === 0) {
            throw new Error('Fee Structure Not Found');
        }
        fee_title = fee_title || structures[0].fee_title;
        total_amount = total_amount !== undefined ? total_amount : structures[0].amount;
        due_date = due_date || structures[0].due_date;
    }

    if (!fee_title || !total_amount) {
        throw new Error('fee_title and total_amount are required');
    }

    const [result] = await db.execute(
        `INSERT INTO student_fees (student_id, fee_structure_id, fee_title, total_amount, due_date)
        VALUES (?, ?, ?, ?, ?)`,
        [student_id, fee_structure_id, fee_title, total_amount, due_date]
    );

    return {
        id: result.insertId,
        student_id,
        fee_structure_id,
        fee_title,
        total_amount,
        paid_amount: 0,
        due_date,
        status: 'PENDING'
    };
};

export const getAllStudentFees = async () => {
    const [rows] = await db.execute(
        `SELECT student_fees.*, students.student_number, students.full_name
        FROM student_fees
        JOIN students ON student_fees.student_id = students.id
        ORDER BY student_fees.id DESC`
    );
    return rows;
};

export const getFeesByStudentId = async (studentId) => {
    const [student] = await db.execute('SELECT id FROM students WHERE id = ?', [studentId]);
    if (student.length === 0) {
        throw new Error('Student Not Found');
    }

    const [fees] = await db.execute(
        'SELECT * FROM student_fees WHERE student_id = ? ORDER BY id DESC',
        [studentId]
    );

    let total_fee = 0;
    let total_paid = 0;
    for (const fee of fees) {
        total_fee += Number(fee.total_amount);
        total_paid += Number(fee.paid_amount);
    }

    return {
        student_id: Number(studentId),
        summary: {
            total_fee,
            total_paid,
            total_due: total_fee - total_paid
        },
        fees
    };
};

export const getStudentFeeById = async (id) => {
    const [rows] = await db.execute(
        `SELECT student_fees.*, students.student_number, students.full_name
        FROM student_fees
        JOIN students ON student_fees.student_id = students.id
        WHERE student_fees.id = ?`,
        [id]
    );
    if (rows.length === 0) {
        throw new Error('Student Fee Not Found');
    }
    return rows[0];
};

export const deleteStudentFee = async (id) => {
    const [existing] = await db.execute('SELECT id FROM student_fees WHERE id = ?', [id]);
    if (existing.length === 0) {
        throw new Error('Student Fee Not Found');
    }

    await db.execute('DELETE FROM student_fees WHERE id = ?', [id]);
    return { message: 'Student fee deleted successfully' };
};

