import {
    createCourse,
    getAllCourses,
    getCourseById,
    updateCourse,
    deleteCourse
} from '../services/course_services/course.service.js';

export const createCourseController = async (req, res) => {
    try {
        const result = await createCourse(req.body);
        return res.status(201).json({
            success: true,
            message: 'Course created successfully',
            data: result
        });
    } catch (error) {
        const status = error.message === 'Department Not Found' ? 404 : 400;
        return res.status(status).json({
            success: false,
            message: error.message
        });
    }
};

export const getAllCoursesController = async (req, res) => {
    try {
        const data = await getAllCourses();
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

export const getCourseByIdController = async (req, res) => {
    try {
        const data = await getCourseById(req.params.id);
        return res.status(200).json({
            success: true,
            data
        });
    } catch (error) {
        const status = error.message === 'Course Not Found' ? 404 : 500;
        return res.status(status).json({
            success: false,
            message: error.message
        });
    }
};

export const updateCourseController = async (req, res) => {
    try {
        const data = await updateCourse(req.params.id, req.body);
        return res.status(200).json({
            success: true,
            message: 'Course updated successfully',
            data
        });
    } catch (error) {
        const status =
            error.message === 'Course Not Found' || error.message === 'Department Not Found'
                ? 404
                : 400;
        return res.status(status).json({
            success: false,
            message: error.message
        });
    }
};

export const deleteCourseController = async (req, res) => {
    try {
        const result = await deleteCourse(req.params.id);
        return res.status(200).json({
            success: true,
            message: result.message
        });
    } catch (error) {
        const status = error.message === 'Course Not Found' ? 404 : 500;
        return res.status(status).json({
            success: false,
            message: error.message
        });
    }
};

