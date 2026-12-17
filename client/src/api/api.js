import axios from 'axios';

const rawApiUrl = (import.meta.env.VITE_API_URL || '').trim().replace(/\/+$/, '');
const baseURL = rawApiUrl
  ? rawApiUrl.endsWith('/api')
    ? rawApiUrl
    : `${rawApiUrl}/api`
  : '/api';

const api = axios.create({
  baseURL,
  headers: {
    'Content-Type': 'application/json'
  }
});

// Attach JWT token automatically on every request
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// Auth
export const loginUser = (data) => api.post('/auth/login', data);
export const registerUser = (data) => api.post('/auth/register', data);
export const getMe = () => api.get('/auth/me');
export const getAllUsers = () => api.get('/auth/users');

// Departments
export const getDepartments = () => api.get('/departments');
export const createDepartment = (data) => api.post('/departments', data);
export const updateDepartment = (id, data) => api.put(`/departments/${id}`, data);
export const deleteDepartment = (id) => api.delete(`/departments/${id}`);

// Courses
export const getCourses = () => api.get('/courses');
export const createCourse = (data) => api.post('/courses', data);
export const updateCourse = (id, data) => api.put(`/courses/${id}`, data);
export const deleteCourse = (id) => api.delete(`/courses/${id}`);

// Classes
export const getClasses = () => api.get('/classes');
export const createClass = (data) => api.post('/classes', data);
export const updateClass = (id, data) => api.put(`/classes/${id}`, data);
export const deleteClass = (id) => api.delete(`/classes/${id}`);

// Admissions
export const getAdmissions = () => api.get('/admission/get');
export const createAdmission = (data) => api.post('/admission/form/create', data);
export const updateAdmission = (id, data) => api.patch(`/admission/patch/${id}`, data);
export const updateAdmissionStatus = (id, status) => api.patch(`/admission/status/${id}`, { status });
export const deleteAdmission = (id) => api.delete(`/admission/delete/${id}`);

// Students & Registration (Admin only)
export const registerStudent = (data) => api.post('/students/register', data);
export const getStudents = () => api.get('/students');
export const getStudentById = (id) => api.get(`/students/${id}`);
export const updateStudent = (id, data) => api.put(`/students/${id}`, data);
export const deleteStudent = (id) => api.delete(`/students/${id}`);

// Student Profiles (Admin only)
export const getStudentProfile = (studentId) => api.get(`/students/${studentId}/profile`);
export const saveStudentProfile = (studentId, data) => api.put(`/students/${studentId}/profile`, data);

// Fees
export const getFeeStructures = () => api.get('/fees/structures');
export const createFeeStructure = (data) => api.post('/fees/structures', data);
export const deleteFeeStructure = (id) => api.delete(`/fees/structures/${id}`);
export const getStudentFees = () => api.get('/fees');
export const getFeesByStudent = (studentId) => api.get(`/fees/student/${studentId}`);
export const assignFeeToStudent = (data) => api.post('/fees/assign', data);
export const deleteStudentFee = (id) => api.delete(`/fees/${id}`);

// Payments
export const getPayments = () => api.get('/payments');
export const getPaymentsByStudent = (studentId) => api.get(`/payments/student/${studentId}`);
export const recordPayment = (data) => api.post('/payments', data);

// Attendance & Total Attendance
export const getAttendanceClassStudents = (classId) => api.get(`/attendance/class/${classId}/students`);
export const markAttendance = (data) => api.post('/attendance', data);
export const getAttendanceByClass = (classId, date) =>
  api.get(`/attendance/class/${classId}`, { params: date ? { date } : {} });
export const getAttendanceByStudent = (studentId) => api.get(`/attendance/student/${studentId}`);
export const getTotalAttendanceByStudent = (studentId) => api.get(`/attendance/total/student/${studentId}`);
export const getTotalAttendanceByClass = (classId) => api.get(`/attendance/total/class/${classId}`);

export default api;
