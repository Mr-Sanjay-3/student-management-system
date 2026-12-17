import {
    registerStudent,
    getAllStudents,
    getStudentById,
    updateStudent,
    deleteStudent
} from '../services/student_services/student.service.js';

export const registerStudentController = async (req, res) => {
    try {
        const result = await registerStudent(req.body);
        return res.status(201).json({
            success: true,
            message: 'Student registered successfully',
            data: result
        });
    } catch (error) {
        const status =
            error.message === 'Admission Application Not Found' ||
            error.message === 'Class Not Found'
                ? 404
                : 400;
        return res.status(status).json({
            success: false,
            message: error.message
        });
    }
};

export const getAllStudentsController = async (req, res) => {
    try {
        const data = await getAllStudents();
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

export const getStudentByIdController = async (req, res) => {
    try {
        const data = await getStudentById(req.params.id);
        return res.status(200).json({
            success: true,
            data
        });
    } catch (error) {
        const status = error.message === 'Student Not Found' ? 404 : 500;
        return res.status(status).json({
            success: false,
            message: error.message
        });
    }
};

export const updateStudentController = async (req, res) => {
    try {
        const data = await updateStudent(req.params.id, req.body);
        return res.status(200).json({
            success: true,
            message: 'Student updated successfully',
            data
        });
    } catch (error) {
        const status =
            error.message === 'Student Not Found' ||
            error.message === 'Course Not Found' ||
            error.message === 'Class Not Found'
                ? 404
                : 400;
        return res.status(status).json({
            success: false,
            message: error.message
        });
    }
};

export const deleteStudentController = async (req, res) => {
    try {
        const result = await deleteStudent(req.params.id);
        return res.status(200).json({
            success: true,
            message: result.message
        });
    } catch (error) {
        const status = error.message === 'Student Not Found' ? 404 : 500;
        return res.status(status).json({
            success: false,
            message: error.message
        });
    }
};

