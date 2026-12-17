import express from 'express';
import {
    createDepartmentController,
    getAllDepartmentsController,
    getDepartmentByIdController,
    updateDepartmentController,
    deleteDepartmentController
} from '../controllers/department.controller.js';
import { verifyToken, allowRoles } from '../middlewares/auth.middleware.js';

const router = express.Router();

router.get('/departments', verifyToken, allowRoles('ADMIN', 'STAFF'), getAllDepartmentsController);
router.get('/departments/:id', verifyToken, allowRoles('ADMIN', 'STAFF'), getDepartmentByIdController);
router.post('/departments', verifyToken, allowRoles('ADMIN'), createDepartmentController);
router.put('/departments/:id', verifyToken, allowRoles('ADMIN'), updateDepartmentController);
router.delete('/departments/:id', verifyToken, allowRoles('ADMIN'), deleteDepartmentController);

export default router;
