import express from 'express';
import {
    registerStudentController,
    getAllStudentsController,
    getStudentByIdController,
    updateStudentController,
    deleteStudentController
} from '../controllers/student.controller.js';
import {
    getStudentProfileController,
    saveStudentProfileController
} from '../controllers/studentProfile.controller.js';
import { verifyToken, allowRoles } from '../middlewares/auth.middleware.js';

const router = express.Router();

// Only Admin can access student data, registration, and profiles
router.use('/students', verifyToken, allowRoles('ADMIN'));

router.post('/students/register', registerStudentController);
router.get('/students', getAllStudentsController);
router.get('/students/:id', getStudentByIdController);
router.put('/students/:id', updateStudentController);
router.delete('/students/:id', deleteStudentController);

router.get('/students/:studentId/profile', getStudentProfileController);
router.post('/students/:studentId/profile', saveStudentProfileController);
router.put('/students/:studentId/profile', saveStudentProfileController);

export default router;
