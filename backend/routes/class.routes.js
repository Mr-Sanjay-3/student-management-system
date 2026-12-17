import express from 'express';
import {
    createClassController,
    getAllClassesController,
    getClassByIdController,
    updateClassController,
    deleteClassController
} from '../controllers/class.controller.js';
import { verifyToken, allowRoles } from '../middlewares/auth.middleware.js';

const router = express.Router();

router.get('/classes', verifyToken, allowRoles('ADMIN', 'STAFF'), getAllClassesController);
router.get('/classes/:id', verifyToken, allowRoles('ADMIN', 'STAFF'), getClassByIdController);
router.post('/classes', verifyToken, allowRoles('ADMIN'), createClassController);
router.put('/classes/:id', verifyToken, allowRoles('ADMIN'), updateClassController);
router.delete('/classes/:id', verifyToken, allowRoles('ADMIN'), deleteClassController);

export default router;
