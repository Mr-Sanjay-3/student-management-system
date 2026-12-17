import express from 'express';
import {
    recordPaymentController,
    getAllPaymentsController,
    getPaymentsByStudentIdController,
    getPaymentByIdController
} from '../controllers/payment.controller.js';
import { verifyToken, allowRoles } from '../middlewares/auth.middleware.js';

const router = express.Router();

router.use('/payments', verifyToken, allowRoles('ADMIN', 'STAFF'));

router.post('/payments', recordPaymentController);
router.get('/payments', getAllPaymentsController);
router.get('/payments/student/:studentId', getPaymentsByStudentIdController);
router.get('/payments/:id', getPaymentByIdController);

export default router;
