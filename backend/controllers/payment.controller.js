import {
    recordPayment,
    getAllPayments,
    getPaymentsByStudentId,
    getPaymentById
} from '../services/payment_services/payment.service.js';

export const recordPaymentController = async (req, res) => {
    try {
        const result = await recordPayment(req.body);
        return res.status(201).json({
            success: true,
            message: 'Payment recorded successfully',
            data: result
        });
    } catch (error) {
        const status =
            error.message === 'Student Not Found' || error.message === 'Student Fee Not Found'
                ? 404
                : 400;
        return res.status(status).json({
            success: false,
            message: error.message
        });
    }
};

export const getAllPaymentsController = async (req, res) => {
    try {
        const data = await getAllPayments();
        return res.status(200).json({ success: true, data });
    } catch (error) {
        return res.status(500).json({ success: false, message: error.message });
    }
};

export const getPaymentsByStudentIdController = async (req, res) => {
    try {
        const data = await getPaymentsByStudentId(req.params.studentId);
        return res.status(200).json({ success: true, data });
    } catch (error) {
        const status = error.message === 'Student Not Found' ? 404 : 500;
        return res.status(status).json({ success: false, message: error.message });
    }
};

export const getPaymentByIdController = async (req, res) => {
    try {
        const data = await getPaymentById(req.params.id);
        return res.status(200).json({ success: true, data });
    } catch (error) {
        const status = error.message === 'Payment Record Not Found' ? 404 : 500;
        return res.status(status).json({ success: false, message: error.message });
    }
};

