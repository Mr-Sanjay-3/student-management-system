import {
    createClass,
    getAllClasses,
    getClassById,
    updateClass,
    deleteClass
} from '../services/class_services/class.service.js';

export const createClassController = async (req, res) => {
    try {
        const result = await createClass(req.body);
        return res.status(201).json({
            success: true,
            message: 'Class created successfully',
            data: result
        });
    } catch (error) {
        const status = error.message === 'Course Not Found' ? 404 : 400;
        return res.status(status).json({
            success: false,
            message: error.message
        });
    }
};

export const getAllClassesController = async (req, res) => {
    try {
        const data = await getAllClasses();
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

export const getClassByIdController = async (req, res) => {
    try {
        const data = await getClassById(req.params.id);
        return res.status(200).json({
            success: true,
            data
        });
    } catch (error) {
        const status = error.message === 'Class Not Found' ? 404 : 500;
        return res.status(status).json({
            success: false,
            message: error.message
        });
    }
};

export const updateClassController = async (req, res) => {
    try {
        const data = await updateClass(req.params.id, req.body);
        return res.status(200).json({
            success: true,
            message: 'Class updated successfully',
            data
        });
    } catch (error) {
        const status =
            error.message === 'Class Not Found' || error.message === 'Course Not Found'
                ? 404
                : 400;
        return res.status(status).json({
            success: false,
            message: error.message
        });
    }
};

export const deleteClassController = async (req, res) => {
    try {
        const result = await deleteClass(req.params.id);
        return res.status(200).json({
            success: true,
            message: result.message
        });
    } catch (error) {
        const status = error.message === 'Class Not Found' ? 404 : 500;
        return res.status(status).json({
            success: false,
            message: error.message
        });
    }
};

