import express from 'express';
import {
    createFeeStructureController,
    getAllFeeStructuresController,
    getFeeStructureByIdController,
    updateFeeStructureController,
    deleteFeeStructureController,
    assignFeeToStudentController,
    getAllStudentFeesController,
    getFeesByStudentIdController,
    getStudentFeeByIdController,
    deleteStudentFeeController
} from '../controllers/fee.controller.js';
import { verifyToken, allowRoles } from '../middlewares/auth.middleware.js';

const router = express.Router();

// Fee Structures
router.post('/fees/structures', verifyToken, allowRoles('ADMIN'), createFeeStructureController);
router.get('/fees/structures', verifyToken, allowRoles('ADMIN', 'STAFF'), getAllFeeStructuresController);
router.get('/fees/structures/:id', verifyToken, allowRoles('ADMIN', 'STAFF'), getFeeStructureByIdController);
router.put('/fees/structures/:id', verifyToken, allowRoles('ADMIN'), updateFeeStructureController);
router.delete('/fees/structures/:id', verifyToken, allowRoles('ADMIN'), deleteFeeStructureController);

// Student Fees
router.post('/fees/assign', verifyToken, allowRoles('ADMIN'), assignFeeToStudentController);
router.get('/fees/student/:studentId', verifyToken, allowRoles('ADMIN', 'STAFF'), getFeesByStudentIdController);
router.get('/fees', verifyToken, allowRoles('ADMIN', 'STAFF'), getAllStudentFeesController);
router.get('/fees/:id', verifyToken, allowRoles('ADMIN', 'STAFF'), getStudentFeeByIdController);
router.delete('/fees/:id', verifyToken, allowRoles('ADMIN'), deleteStudentFeeController);

export default router;
