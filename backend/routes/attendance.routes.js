import express from 'express';
import {
    markAttendanceController,
    getClassStudentsForAttendanceController,
    getAttendanceByClassController,
    getAttendanceByStudentController,
    updateAttendanceController,
    deleteAttendanceController,
    getTotalAttendanceByStudentController,
    getTotalAttendanceByClassController
} from '../controllers/attendance.controller.js';
import { verifyToken, allowRoles } from '../middlewares/auth.middleware.js';

const router = express.Router();

// Total Attendance
router.get('/attendance/total/student/:studentId', verifyToken, allowRoles('ADMIN', 'STAFF'), getTotalAttendanceByStudentController);
router.get('/attendance/total/class/:classId', verifyToken, allowRoles('ADMIN', 'STAFF'), getTotalAttendanceByClassController);

// Attendance
router.get('/attendance/class/:classId/students', verifyToken, allowRoles('ADMIN', 'STAFF'), getClassStudentsForAttendanceController);
router.post('/attendance', verifyToken, allowRoles('ADMIN', 'STAFF'), markAttendanceController);
router.get('/attendance/class/:classId', verifyToken, allowRoles('ADMIN', 'STAFF'), getAttendanceByClassController);
router.get('/attendance/student/:studentId', verifyToken, allowRoles('ADMIN', 'STAFF'), getAttendanceByStudentController);
router.put('/attendance/:id', verifyToken, allowRoles('ADMIN', 'STAFF'), updateAttendanceController);
router.delete('/attendance/:id', verifyToken, allowRoles('ADMIN'), deleteAttendanceController);

export default router;
