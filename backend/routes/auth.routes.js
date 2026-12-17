import express from 'express';
import {
    registerController,
    loginController,
    getMeController,
    getAllUsersController
} from '../controllers/auth.controller.js';
import { verifyToken, allowRoles } from '../middlewares/auth.middleware.js';

const router = express.Router();

router.post('/auth/register', registerController);
router.post('/auth/login', loginController);
router.get('/auth/me', verifyToken, getMeController);
router.get('/auth/users', verifyToken, allowRoles('ADMIN'), getAllUsersController);

export default router;

