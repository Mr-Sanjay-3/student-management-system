import {
    createFeeStructure,
    getAllFeeStructures,
    getFeeStructureById,
    updateFeeStructure,
    deleteFeeStructure,
    assignFeeToStudent,
    getAllStudentFees,
    getFeesByStudentId,
    getStudentFeeById,
    deleteStudentFee
} from '../services/fee_services/fee.service.js';

export const createFeeStructureController = async (req, res) => {
    try {
        const result = await createFeeStructure(req.body);
        return res.status(201).json({
            success: true,
            message: 'Fee structure created successfully',
            data: result
        });
    } catch (error) {
        const status = error.message === 'Course Not Found' ? 404 : 400;
        return res.status(status).json({ success: false, message: error.message });
    }
};

export const getAllFeeStructuresController = async (req, res) => {
    try {
        const data = await getAllFeeStructures();
        return res.status(200).json({ success: true, data });
    } catch (error) {
        return res.status(500).json({ success: false, message: error.message });
    }
};

export const getFeeStructureByIdController = async (req, res) => {
    try {
        const data = await getFeeStructureById(req.params.id);
        return res.status(200).json({ success: true, data });
    } catch (error) {
        const status = error.message === 'Fee Structure Not Found' ? 404 : 500;
        return res.status(status).json({ success: false, message: error.message });
    }
};

export const updateFeeStructureController = async (req, res) => {
    try {
        const data = await updateFeeStructure(req.params.id, req.body);
        return res.status(200).json({
            success: true,
            message: 'Fee structure updated successfully',
            data
        });
    } catch (error) {
        const status =
            error.message === 'Fee Structure Not Found' || error.message === 'Course Not Found'
                ? 404
                : 400;
        return res.status(status).json({ success: false, message: error.message });
    }
};

export const deleteFeeStructureController = async (req, res) => {
    try {
        const result = await deleteFeeStructure(req.params.id);
        return res.status(200).json({ success: true, message: result.message });
    } catch (error) {
        const status = error.message === 'Fee Structure Not Found' ? 404 : 500;
        return res.status(status).json({ success: false, message: error.message });
    }
};

export const assignFeeToStudentController = async (req, res) => {
    try {
        const result = await assignFeeToStudent(req.body);
        return res.status(201).json({
            success: true,
            message: 'Fee assigned to student successfully',
            data: result
        });
    } catch (error) {
        const status =
            error.message === 'Student Not Found' || error.message === 'Fee Structure Not Found'
                ? 404
                : 400;
        return res.status(status).json({ success: false, message: error.message });
    }
};

export const getAllStudentFeesController = async (req, res) => {
    try {
        const data = await getAllStudentFees();
        return res.status(200).json({ success: true, data });
    } catch (error) {
        return res.status(500).json({ success: false, message: error.message });
    }
};

export const getFeesByStudentIdController = async (req, res) => {
    try {
        const data = await getFeesByStudentId(req.params.studentId);
        return res.status(200).json({ success: true, data });
    } catch (error) {
        const status = error.message === 'Student Not Found' ? 404 : 500;
        return res.status(status).json({ success: false, message: error.message });
    }
};

export const getStudentFeeByIdController = async (req, res) => {
    try {
        const data = await getStudentFeeById(req.params.id);
        return res.status(200).json({ success: true, data });
    } catch (error) {
        const status = error.message === 'Student Fee Not Found' ? 404 : 500;
        return res.status(status).json({ success: false, message: error.message });
    }
};

export const deleteStudentFeeController = async (req, res) => {
    try {
        const result = await deleteStudentFee(req.params.id);
        return res.status(200).json({ success: true, message: result.message });
    } catch (error) {
        const status = error.message === 'Student Fee Not Found' ? 404 : 500;
        return res.status(status).json({ success: false, message: error.message });
    }
};

