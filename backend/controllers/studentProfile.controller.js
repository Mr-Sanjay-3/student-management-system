import {
    getStudentProfile,
    saveStudentProfile
} from '../services/student_services/studentProfile.service.js';

export const getStudentProfileController = async (req, res) => {
    try {
        const data = await getStudentProfile(req.params.studentId);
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

export const saveStudentProfileController = async (req, res) => {
    try {
        const data = await saveStudentProfile(req.params.studentId, req.body);
        return res.status(200).json({
            success: true,
            message: 'Student profile saved successfully',
            data
        });
    } catch (error) {
        const status = error.message === 'Student Not Found' ? 404 : 400;
        return res.status(status).json({
            success: false,
            message: error.message
        });
    }
};

