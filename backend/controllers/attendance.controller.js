import {
    markAttendance,
    getClassStudentsForAttendance,
    getAttendanceByClass,
    getAttendanceByStudent,
    updateAttendance,
    deleteAttendance,
    getTotalAttendanceByStudent,
    getTotalAttendanceByClass
} from '../services/attendance_services/attendance.service.js';

export const markAttendanceController = async (req, res) => {
    try {
        const result = await markAttendance(req.body);
        return res.status(201).json({
            success: true,
            message: 'Attendance marked successfully',
            data: result
        });
    } catch (error) {
        const status = error.message.includes('Not Found') ? 404 : 400;
        return res.status(status).json({ success: false, message: error.message });
    }
};

export const getClassStudentsForAttendanceController = async (req, res) => {
    try {
        const data = await getClassStudentsForAttendance(req.params.classId);
        return res.status(200).json({ success: true, data });
    } catch (error) {
        const status = error.message === 'Class Not Found' ? 404 : 500;
        return res.status(status).json({ success: false, message: error.message });
    }
};

export const getAttendanceByClassController = async (req, res) => {
    try {
        const data = await getAttendanceByClass(req.params.classId, req.query.date);
        return res.status(200).json({ success: true, data });
    } catch (error) {
        const status = error.message === 'Class Not Found' ? 404 : 500;
        return res.status(status).json({ success: false, message: error.message });
    }
};

export const getAttendanceByStudentController = async (req, res) => {
    try {
        const data = await getAttendanceByStudent(req.params.studentId);
        return res.status(200).json({ success: true, data });
    } catch (error) {
        const status = error.message === 'Student Not Found' ? 404 : 500;
        return res.status(status).json({ success: false, message: error.message });
    }
};

export const updateAttendanceController = async (req, res) => {
    try {
        const data = await updateAttendance(req.params.id, req.body);
        return res.status(200).json({
            success: true,
            message: 'Attendance updated successfully',
            data
        });
    } catch (error) {
        const status = error.message === 'Attendance Record Not Found' ? 404 : 400;
        return res.status(status).json({ success: false, message: error.message });
    }
};

export const deleteAttendanceController = async (req, res) => {
    try {
        const result = await deleteAttendance(req.params.id);
        return res.status(200).json({ success: true, message: result.message });
    } catch (error) {
        const status = error.message === 'Attendance Record Not Found' ? 404 : 500;
        return res.status(status).json({ success: false, message: error.message });
    }
};

export const getTotalAttendanceByStudentController = async (req, res) => {
    try {
        const data = await getTotalAttendanceByStudent(req.params.studentId);
        return res.status(200).json({ success: true, data });
    } catch (error) {
        const status = error.message === 'Student Not Found' ? 404 : 500;
        return res.status(status).json({ success: false, message: error.message });
    }
};

export const getTotalAttendanceByClassController = async (req, res) => {
    try {
        const data = await getTotalAttendanceByClass(req.params.classId);
        return res.status(200).json({ success: true, data });
    } catch (error) {
        const status = error.message === 'Class Not Found' ? 404 : 500;
        return res.status(status).json({ success: false, message: error.message });
    }
};

