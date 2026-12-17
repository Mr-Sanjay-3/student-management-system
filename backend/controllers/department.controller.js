import {
    createDepartment,
    getAllDepartments,
    getDepartmentById,
    updateDepartment,
    deleteDepartment
} from '../services/department_services/department.service.js';

export const createDepartmentController = async (req, res) => {
    try {
        const result = await createDepartment(req.body);
        return res.status(201).json({
            success: true,
            message: 'Department created successfully',
            data: result
        });
    } catch (error) {
        return res.status(400).json({
            success: false,
            message: error.message
        });
    }
};

export const getAllDepartmentsController = async (req, res) => {
    try {
        const data = await getAllDepartments();
        return res.status(200).json({
            success: true,
            data
        });
    } catch (error) {
        return res.status(500).json({
            success: false,
            message: error.message
        });
    }
};

export const getDepartmentByIdController = async (req, res) => {
    try {
        const data = await getDepartmentById(req.params.id);
        return res.status(200).json({
            success: true,
            data
        });
    } catch (error) {
        const status = error.message === 'Department Not Found' ? 404 : 500;
        return res.status(status).json({
            success: false,
            message: error.message
        });
    }
};

export const updateDepartmentController = async (req, res) => {
    try {
        const data = await updateDepartment(req.params.id, req.body);
        return res.status(200).json({
            success: true,
            message: 'Department updated successfully',
            data
        });
    } catch (error) {
        const status = error.message === 'Department Not Found' ? 404 : 400;
        return res.status(status).json({
            success: false,
            message: error.message
        });
    }
};

export const deleteDepartmentController = async (req, res) => {
    try {
        const result = await deleteDepartment(req.params.id);
        return res.status(200).json({
            success: true,
            message: result.message
        });
    } catch (error) {
        const status = error.message === 'Department Not Found' ? 404 : 500;
        return res.status(status).json({
            success: false,
            message: error.message
        });
    }
};

