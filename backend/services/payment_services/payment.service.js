import { databaseConnection } from '../../config/dbconnection.js';

const db = databaseConnection();

export const recordPayment = async (data) => {
    const {
        student_id,
        student_fee_id,
        amount_paid,
        payment_method = 'CASH',
        payment_date = new Date().toISOString().split('T')[0],
        remarks = null
    } = data;

    if (!student_id || !student_fee_id || !amount_paid) {
        throw new Error('student_id, student_fee_id, and amount_paid are required');
    }

    const paidNum = Number(amount_paid);
    if (isNaN(paidNum) || paidNum <= 0) {
        throw new Error('amount_paid must be greater than 0');
    }

    const [student] = await db.execute('SELECT id FROM students WHERE id = ?', [student_id]);
    if (student.length === 0) {
        throw new Error('Student Not Found');
    }

    const [fees] = await db.execute('SELECT * FROM student_fees WHERE id = ?', [student_fee_id]);
    if (fees.length === 0) {
        throw new Error('Student Fee Not Found');
    }

    const fee = fees[0];
    if (fee.student_id !== Number(student_id)) {
        throw new Error('This fee record does not belong to the given student');
    }

    const remaining = Number(fee.total_amount) - Number(fee.paid_amount);
    if (paidNum > remaining) {
        throw new Error(`Payment exceeds remaining fee balance (${remaining})`);
    }

    const receiptNumber = `PAY${Date.now()}`;

    const [result] = await db.execute(
        `INSERT INTO payments (
            receipt_number, student_id, student_fee_id, amount_paid, payment_method, payment_date, remarks
        ) VALUES (?, ?, ?, ?, ?, ?, ?)`,
        [receiptNumber, student_id, student_fee_id, paidNum, payment_method, payment_date, remarks]
    );

    const newPaidAmount = Number(fee.paid_amount) + paidNum;
    const newStatus = newPaidAmount >= Number(fee.total_amount) ? 'PAID' : 'PARTIAL';

    await db.execute(
        'UPDATE student_fees SET paid_amount = ?, status = ? WHERE id = ?',
        [newPaidAmount, newStatus, student_fee_id]
    );

    return {
        id: result.insertId,
        receipt_number: receiptNumber,
        student_id: Number(student_id),
        student_fee_id: Number(student_fee_id),
        amount_paid: paidNum,
        payment_method,
        payment_date,
        fee_status: newStatus
    };
};

export const getAllPayments = async () => {
    const [rows] = await db.execute(
        `SELECT payments.*,
                students.student_number,
                students.full_name,
                student_fees.fee_title
        FROM payments
        JOIN students ON payments.student_id = students.id
        JOIN student_fees ON payments.student_fee_id = student_fees.id
        ORDER BY payments.id DESC`
    );
    return rows;
};

export const getPaymentsByStudentId = async (studentId) => {
    const [student] = await db.execute('SELECT id FROM students WHERE id = ?', [studentId]);
    if (student.length === 0) {
        throw new Error('Student Not Found');
    }

    const [rows] = await db.execute(
        `SELECT payments.*, student_fees.fee_title
        FROM payments
        JOIN student_fees ON payments.student_fee_id = student_fees.id
        WHERE payments.student_id = ?
        ORDER BY payments.id DESC`,
        [studentId]
    );
    return rows;
};

export const getPaymentById = async (id) => {
    const [rows] = await db.execute(
        `SELECT payments.*,
                students.student_number,
                students.full_name,
                student_fees.fee_title
        FROM payments
        JOIN students ON payments.student_id = students.id
        JOIN student_fees ON payments.student_fee_id = student_fees.id
        WHERE payments.id = ?`,
        [id]
    );
    if (rows.length === 0) {
        throw new Error('Payment Record Not Found');
    }
    return rows[0];
};

