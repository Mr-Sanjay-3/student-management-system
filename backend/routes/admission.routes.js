import express from 'express';
import { createAdmission } from '../controllers/createAdmission.controller.js';
import {
    getAllAdmissionsController,
    getAdmisionByIdController
} from '../controllers/getAllAdmissions.controller.js';
import {
    updateAdmissionController,
    updateAdmissionStatusController
} from '../controllers/updateAdmissions.controller.js';
import { deleteAdmissionController } from '../controllers/deleteAdmissions.controller.js';
import { verifyToken, allowRoles } from '../middlewares/auth.middleware.js';

const router = express.Router();

// Public application form
router.post('/admission/form/create', createAdmission);

// Admin & Staff can view applications
router.get('/admission/get', verifyToken, allowRoles('ADMIN', 'STAFF'), getAllAdmissionsController);
router.get('/admission/get/:id', verifyToken, allowRoles('ADMIN', 'STAFF'), getAdmisionByIdController);

// Only Admin can edit, approve/reject, or delete applications
router.patch('/admission/patch/:id', verifyToken, allowRoles('ADMIN'), updateAdmissionController);
router.patch('/admission/status/:id', verifyToken, allowRoles('ADMIN'), updateAdmissionStatusController);
router.delete('/admission/delete/:id', verifyToken, allowRoles('ADMIN'), deleteAdmissionController);

export default router;
