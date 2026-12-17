import express from 'express';
import {
    createCourseController,
    getAllCoursesController,
    getCourseByIdController,
    updateCourseController,
    deleteCourseController
} from '../controllers/course.controller.js';
import { verifyToken, allowRoles } from '../middlewares/auth.middleware.js';

const router = express.Router();

router.get('/courses', verifyToken, allowRoles('ADMIN', 'STAFF'), getAllCoursesController);
router.get('/courses/:id', verifyToken, allowRoles('ADMIN', 'STAFF'), getCourseByIdController);
router.post('/courses', verifyToken, allowRoles('ADMIN'), createCourseController);
router.put('/courses/:id', verifyToken, allowRoles('ADMIN'), updateCourseController);
router.delete('/courses/:id', verifyToken, allowRoles('ADMIN'), deleteCourseController);

export default router;
