import express from 'express';
import AuthRoutes from './routes/auth.routes.js';
import AdmissionRoutes from './routes/admission.routes.js';
import DepartmentRoutes from './routes/department.routes.js';
import CourseRoutes from './routes/course.routes.js';
import ClassRoutes from './routes/class.routes.js';
import StudentRoutes from './routes/student.routes.js';
import FeeRoutes from './routes/fee.routes.js';
import PaymentRoutes from './routes/payment.routes.js';
import AttendanceRoutes from './routes/attendance.routes.js';

const app = express();
app.use(express.json());

// Allow frontend requests
app.use((req, res, next) => {
    res.header('Access-Control-Allow-Origin', '*');
    res.header('Access-Control-Allow-Methods', 'GET, POST, PUT, PATCH, DELETE, OPTIONS');
    res.header('Access-Control-Allow-Headers', 'Content-Type, Authorization');
    if (req.method === 'OPTIONS') {
        return res.sendStatus(200);
    }
    next();
});

// Routes
app.use('/api', AuthRoutes);
app.use('/api', AdmissionRoutes);
app.use('/api', DepartmentRoutes);
app.use('/api', CourseRoutes);
app.use('/api', ClassRoutes);
app.use('/api', StudentRoutes);
app.use('/api', FeeRoutes);
app.use('/api', PaymentRoutes);
app.use('/api', AttendanceRoutes);

export default app;
