import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { UserCheck } from 'lucide-react';
import {
  getAdmissions,
  getStudents,
  getClasses,
  getCourses,
  registerStudent
} from '../api/api';
import StatusBadge from '../components/StatusBadge';

export default function RegistrationPage() {
  const [approvedApps, setApprovedApps] = useState([]);
  const [classes, setClasses] = useState([]);
  const [courses, setCourses] = useState([]);
  const [selectedClassByApp, setSelectedClassByApp] = useState({});
  const [admissionDate, setAdmissionDate] = useState(
    new Date().toISOString().split('T')[0]
  );
  const [message, setMessage] = useState({ type: '', text: '' });

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      const [admRes, stuRes, classRes, courseRes] = await Promise.all([
        getAdmissions(),
        getStudents(),
        getClasses(),
        getCourses()
      ]);

      const admissions = admRes.data.data || [];
      const students = stuRes.data.data || [];
      const registeredAppIds = new Set(students.map((s) => s.application_id));

      const readyApps = admissions.filter(
        (a) => a.status === 'APPROVED' && !registeredAppIds.has(a.id)
      );

      setApprovedApps(readyApps);
      setClasses(classRes.data.data || []);
      setCourses(courseRes.data.data || []);
    } catch (err) {
      setMessage({ type: 'error', text: 'Failed to load registration list' });
    }
  };

  const handleRegister = async (appId) => {
    setMessage({ type: '', text: '' });
    try {
      const classId = selectedClassByApp[appId] || null;
      const res = await registerStudent({
        application_id: appId,
        class_id: classId ? Number(classId) : null,
        admission_date: admissionDate
      });
      setMessage({
        type: 'success',
        text: `Student registered (${res.data.data.student_number})`
      });
      loadData();
    } catch (err) {
      setMessage({
        type: 'error',
        text: err.response?.data?.message || 'Registration failed'
      });
    }
  };

  const getCourseName = (courseId) => {
    const found = courses.find((c) => c.id === courseId);
    return found ? found.course_name : `Course #${courseId}`;
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-semibold text-[#141B29]">Student Registration</h1>
          <p className="text-sm text-slate-500 mt-1">
            Enroll approved admission applications into official student records
          </p>
        </div>
        <div className="flex items-center gap-2">
          <label className="text-xs font-medium text-slate-600">Admission Date:</label>
          <input
            type="date"
            value={admissionDate}
            onChange={(e) => setAdmissionDate(e.target.value)}
            className="px-3 py-2 rounded-xl bg-white border border-[#E5E3DC] text-sm"
          />
        </div>
      </div>

      {message.text && (
        <div
          className={`p-3.5 rounded-xl text-sm border ${
            message.type === 'error'
              ? 'bg-rose-50 border-rose-200 text-rose-700'
              : 'bg-emerald-50 border-emerald-200 text-emerald-700'
          }`}
        >
          {message.text}
        </div>
      )}

      <motion.div
        initial={{ opacity: 0, y: 8 }}
        animate={{ opacity: 1, y: 0 }}
        className="bg-white rounded-2xl border border-[#E5E3DC] overflow-hidden"
      >
        <div className="overflow-x-auto">
          <table className="w-full text-sm text-left">
            <thead className="bg-[#FAF9F6] text-slate-500 text-xs uppercase border-b border-[#EFECE6]">
              <tr>
                <th className="px-5 py-3.5 font-medium">App No</th>
                <th className="px-5 py-3.5 font-medium">Applicant</th>
                <th className="px-5 py-3.5 font-medium">Course</th>
                <th className="px-5 py-3.5 font-medium">Status</th>
                <th className="px-5 py-3.5 font-medium">Assign Class</th>
                <th className="px-5 py-3.5 font-medium text-right">Register</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#EFECE6]">
              {approvedApps.length === 0 ? (
                <tr>
                  <td colSpan="6" className="px-5 py-10 text-center text-slate-400">
                    No pending approved applications waiting for registration.
                  </td>
                </tr>
              ) : (
                approvedApps.map((app) => {
                  const courseClasses = classes.filter((c) => c.course_id === app.course_id);
                  return (
                    <tr key={app.id} className="hover:bg-[#FAF9F6]/60">
                      <td className="px-5 py-4 font-mono text-xs text-slate-600">
                        {app.application_number}
                      </td>
                      <td className="px-5 py-4">
                        <p className="font-medium text-[#141B29]">{app.full_name}</p>
                        <p className="text-xs text-slate-500">{app.email}</p>
                      </td>
                      <td className="px-5 py-4 text-slate-600">
                        {getCourseName(app.course_id)}
                      </td>
                      <td className="px-5 py-4">
                        <StatusBadge status={app.status} />
                      </td>
                      <td className="px-5 py-4">
                        <select
                          value={selectedClassByApp[app.id] || ''}
                          onChange={(e) =>
                            setSelectedClassByApp({
                              ...selectedClassByApp,
                              [app.id]: e.target.value
                            })
                          }
                          className="px-3 py-1.5 rounded-xl border border-[#E5E3DC] text-sm bg-white"
                        >
                          <option value="">Optional: select class</option>
                          {courseClasses.map((cls) => (
                            <option key={cls.id} value={cls.id}>
                              {cls.class_name}
                            </option>
                          ))}
                        </select>
                      </td>
                      <td className="px-5 py-4 text-right">
                        <button
                          onClick={() => handleRegister(app.id)}
                          className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#162B4D] text-white text-xs font-medium hover:bg-[#244B8A] cursor-pointer"
                        >
                          <UserCheck className="w-3.5 h-3.5" /> Register Student
                        </button>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </motion.div>
    </div>
  );
}

