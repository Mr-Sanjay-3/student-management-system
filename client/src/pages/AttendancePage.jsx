import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { CheckCircle2 } from 'lucide-react';
import {
  getClasses,
  getAttendanceClassStudents,
  markAttendance,
  getAttendanceByClass,
  getTotalAttendanceByClass,
  getTotalAttendanceByStudent
} from '../api/api';
import StatusBadge from '../components/StatusBadge';

export default function AttendancePage() {
  const [tab, setTab] = useState('mark');
  const [classes, setClasses] = useState([]);
  const [classStudents, setClassStudents] = useState([]);
  const [selectedClassId, setSelectedClassId] = useState('');
  const [attendanceDate, setAttendanceDate] = useState(
    new Date().toISOString().split('T')[0]
  );
  const [statusMap, setStatusMap] = useState({});
  const [logs, setLogs] = useState([]);
  const [classTotals, setClassTotals] = useState([]);
  const [selectedStudentId, setSelectedStudentId] = useState('');
  const [studentTotal, setStudentTotal] = useState(null);
  const [message, setMessage] = useState({ type: '', text: '' });

  useEffect(() => {
    loadInitial();
  }, []);

  const loadInitial = async () => {
    try {
      const classRes = await getClasses();
      const classList = classRes.data.data || [];
      setClasses(classList);
      if (classList.length > 0) {
        setSelectedClassId(String(classList[0].id));
      }
    } catch (err) {
      setMessage({ type: 'error', text: 'Failed to load classes' });
    }
  };

  useEffect(() => {
    if (!selectedClassId) return;
    loadClassRoster();
    if (tab === 'logs') fetchClassLogs();
    if (tab === 'totals') fetchClassTotals();
  }, [tab, selectedClassId, attendanceDate]);

  const loadClassRoster = async () => {
    try {
      const res = await getAttendanceClassStudents(selectedClassId);
      const list = res.data.data || [];
      setClassStudents(list);
      if (list.length > 0 && !selectedStudentId) {
        setSelectedStudentId(String(list[0].id));
      }
    } catch (err) {
      setClassStudents([]);
    }
  };

  const handleStatusPick = (studentId, value) => {
    setStatusMap((prev) => ({ ...prev, [studentId]: value }));
  };

  const handleMarkSubmit = async (e) => {
    e.preventDefault();
    setMessage({ type: '', text: '' });

    if (classStudents.length === 0) {
      setMessage({ type: 'error', text: 'No students assigned to this class' });
      return;
    }

    const records = classStudents.map((stu) => ({
      student_id: stu.id,
      status: statusMap[stu.id] || 'PRESENT'
    }));

    try {
      const res = await markAttendance({
        class_id: Number(selectedClassId),
        attendance_date: attendanceDate,
        records
      });
      setMessage({
        type: 'success',
        text: `Attendance saved for ${res.data.data.marked_count} student(s)`
      });
    } catch (err) {
      setMessage({ type: 'error', text: err.response?.data?.message || 'Failed to save attendance' });
    }
  };

  const fetchClassLogs = async () => {
    try {
      const res = await getAttendanceByClass(selectedClassId, attendanceDate);
      setLogs(res.data.data || []);
    } catch (err) {
      setMessage({ type: 'error', text: 'Failed to load attendance logs' });
    }
  };

  const fetchClassTotals = async () => {
    try {
      const res = await getTotalAttendanceByClass(selectedClassId);
      setClassTotals(res.data.data?.students || []);
    } catch (err) {
      setMessage({ type: 'error', text: 'Failed to load total attendance' });
    }
  };

  const fetchSingleStudentTotal = async (stuId) => {
    if (!stuId) return;
    try {
      const res = await getTotalAttendanceByStudent(stuId);
      setStudentTotal(res.data.data);
    } catch (err) {
      setMessage({ type: 'error', text: 'Failed to load student attendance total' });
    }
  };

  useEffect(() => {
    if (tab === 'totals' && selectedStudentId) {
      fetchSingleStudentTotal(selectedStudentId);
    }
  }, [tab, selectedStudentId]);

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-semibold text-[#141B29]">Attendance & Totals</h1>
          <p className="text-sm text-slate-500 mt-1">
            Mark daily class attendance and review total attendance summaries
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <select
            value={selectedClassId}
            onChange={(e) => setSelectedClassId(e.target.value)}
            className="px-3.5 py-2 rounded-xl bg-white border border-[#E5E3DC] text-sm"
          >
            <option value="">Select Class</option>
            {classes.map((c) => (
              <option key={c.id} value={c.id}>
                {c.class_name}
              </option>
            ))}
          </select>

          {tab !== 'totals' && (
            <input
              type="date"
              value={attendanceDate}
              onChange={(e) => setAttendanceDate(e.target.value)}
              className="px-3.5 py-2 rounded-xl bg-white border border-[#E5E3DC] text-sm"
            />
          )}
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

      <div className="flex gap-2 border-b border-[#E5E3DC]">
        {[
          { id: 'mark', label: 'Mark Attendance' },
          { id: 'logs', label: 'Attendance Logs' },
          { id: 'totals', label: 'Total Attendance' }
        ].map((item) => (
          <button
            key={item.id}
            onClick={() => setTab(item.id)}
            className={`px-4 py-2.5 text-sm font-medium border-b-2 transition-colors cursor-pointer ${
              tab === item.id
                ? 'border-[#162B4D] text-[#162B4D]'
                : 'border-transparent text-slate-500 hover:text-slate-800'
            }`}
          >
            {item.label}
          </button>
        ))}
      </div>

      {tab === 'mark' && (
        <motion.form
          key="mark"
          initial={{ opacity: 0, y: 6 }}
          animate={{ opacity: 1, y: 0 }}
          onSubmit={handleMarkSubmit}
          className="bg-white rounded-2xl border border-[#E5E3DC] overflow-hidden"
        >
          <div className="overflow-x-auto">
            <table className="w-full text-sm text-left">
              <thead className="bg-[#FAF9F6] text-slate-500 text-xs uppercase border-b border-[#EFECE6]">
                <tr>
                  <th className="px-5 py-3.5 font-medium">Student No</th>
                  <th className="px-5 py-3.5 font-medium">Student Name</th>
                  <th className="px-5 py-3.5 font-medium text-right">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#EFECE6]">
                {classStudents.length === 0 ? (
                  <tr>
                    <td colSpan="3" className="px-5 py-8 text-center text-slate-400">
                      No students assigned to this class yet.
                    </td>
                  </tr>
                ) : (
                  classStudents.map((stu) => {
                    const current = statusMap[stu.id] || 'PRESENT';
                    return (
                      <tr key={stu.id} className="hover:bg-[#FAF9F6]/60">
                        <td className="px-5 py-4 font-mono text-xs text-slate-600">
                          {stu.student_number}
                        </td>
                        <td className="px-5 py-4 font-medium text-[#141B29]">{stu.full_name}</td>
                        <td className="px-5 py-4 text-right space-x-1.5">
                          {['PRESENT', 'ABSENT', 'LATE'].map((option) => (
                            <button
                              type="button"
                              key={option}
                              onClick={() => handleStatusPick(stu.id, option)}
                              className={`px-3 py-1.5 rounded-lg text-xs font-medium border transition-colors cursor-pointer ${
                                current === option
                                  ? option === 'PRESENT'
                                    ? 'bg-emerald-600 text-white border-emerald-600'
                                    : option === 'ABSENT'
                                      ? 'bg-rose-600 text-white border-rose-600'
                                      : 'bg-amber-500 text-white border-amber-500'
                                  : 'bg-white text-slate-600 border-[#E5E3DC] hover:bg-slate-50'
                              }`}
                            >
                              {option}
                            </button>
                          ))}
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>
          {classStudents.length > 0 && (
            <div className="px-5 py-4 border-t border-[#EFECE6] bg-[#FAF9F6] flex justify-end">
              <button
                type="submit"
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#162B4D] text-white text-sm font-medium hover:bg-[#244B8A] cursor-pointer"
              >
                <CheckCircle2 className="w-4 h-4" /> Save Attendance
              </button>
            </div>
          )}
        </motion.form>
      )}

      {tab === 'logs' && (
        <motion.div
          key="logs"
          initial={{ opacity: 0, y: 6 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-white rounded-2xl border border-[#E5E3DC] overflow-hidden"
        >
          <div className="overflow-x-auto">
            <table className="w-full text-sm text-left">
              <thead className="bg-[#FAF9F6] text-slate-500 text-xs uppercase border-b border-[#EFECE6]">
                <tr>
                  <th className="px-5 py-3.5 font-medium">Student No</th>
                  <th className="px-5 py-3.5 font-medium">Student Name</th>
                  <th className="px-5 py-3.5 font-medium">Date</th>
                  <th className="px-5 py-3.5 font-medium">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#EFECE6]">
                {logs.length === 0 ? (
                  <tr>
                    <td colSpan="4" className="px-5 py-8 text-center text-slate-400">
                      No attendance recorded for this class on {attendanceDate}.
                    </td>
                  </tr>
                ) : (
                  logs.map((row) => (
                    <tr key={row.id} className="hover:bg-[#FAF9F6]/60">
                      <td className="px-5 py-4 font-mono text-xs text-slate-600">
                        {row.student_number}
                      </td>
                      <td className="px-5 py-4 font-medium text-[#141B29]">{row.full_name}</td>
                      <td className="px-5 py-4 text-slate-600">
                        {String(row.attendance_date).slice(0, 10)}
                      </td>
                      <td className="px-5 py-4">
                        <StatusBadge status={row.status} />
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </motion.div>
      )}

      {tab === 'totals' && (
        <div className="space-y-6">
          {/* Individual Student Total Attendance Card */}
          <div className="bg-white rounded-2xl border border-[#E5E3DC] p-5">
            <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
              <h2 className="text-base font-semibold text-[#141B29]">
                Individual Student Total Attendance
              </h2>
              <select
                value={selectedStudentId}
                onChange={(e) => setSelectedStudentId(e.target.value)}
                className="px-3.5 py-2 rounded-xl border border-[#E5E3DC] text-sm bg-white"
              >
                <option value="">Select Student</option>
                {classStudents.map((s) => (
                  <option key={s.id} value={s.id}>
                    {s.full_name} ({s.student_number})
                  </option>
                ))}
              </select>
            </div>

            {studentTotal ? (
              <div className="grid grid-cols-2 sm:grid-cols-5 gap-3">
                <div className="p-3.5 rounded-xl bg-[#FAF9F6] border border-[#EFECE6]">
                  <p className="text-xs text-slate-500">Total Classes</p>
                  <p className="text-xl font-semibold mt-1">{studentTotal.total_classes}</p>
                </div>
                <div className="p-3.5 rounded-xl bg-emerald-50/70 border border-emerald-200">
                  <p className="text-xs text-emerald-700">Present</p>
                  <p className="text-xl font-semibold text-emerald-800 mt-1">
                    {studentTotal.present_count}
                  </p>
                </div>
                <div className="p-3.5 rounded-xl bg-rose-50/70 border border-rose-200">
                  <p className="text-xs text-rose-700">Absent</p>
                  <p className="text-xl font-semibold text-rose-800 mt-1">
                    {studentTotal.absent_count}
                  </p>
                </div>
                <div className="p-3.5 rounded-xl bg-amber-50/70 border border-amber-200">
                  <p className="text-xs text-amber-700">Late</p>
                  <p className="text-xl font-semibold text-amber-800 mt-1">
                    {studentTotal.late_count}
                  </p>
                </div>
                <div className="p-3.5 rounded-xl bg-[#EEF2F9] border border-[#D4E0F2]">
                  <p className="text-xs text-[#162B4D]">Attendance %</p>
                  <p className="text-xl font-semibold text-[#162B4D] mt-1">
                    {studentTotal.attendance_percentage}%
                  </p>
                </div>
              </div>
            ) : (
              <p className="text-sm text-slate-400">Select a student to view totals.</p>
            )}
          </div>

          {/* Class Total Attendance Table */}
          <motion.div
            key="totals"
            initial={{ opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            className="bg-white rounded-2xl border border-[#E5E3DC] overflow-hidden"
          >
            <div className="px-5 py-4 border-b border-[#EFECE6]">
              <h2 className="text-base font-semibold text-[#141B29]">
                Class Total Attendance Summary
              </h2>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-sm text-left">
                <thead className="bg-[#FAF9F6] text-slate-500 text-xs uppercase border-b border-[#EFECE6]">
                  <tr>
                    <th className="px-5 py-3.5 font-medium">Student No</th>
                    <th className="px-5 py-3.5 font-medium">Name</th>
                    <th className="px-5 py-3.5 font-medium">Total</th>
                    <th className="px-5 py-3.5 font-medium">Present</th>
                    <th className="px-5 py-3.5 font-medium">Absent</th>
                    <th className="px-5 py-3.5 font-medium">Late</th>
                    <th className="px-5 py-3.5 font-medium">Percentage</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#EFECE6]">
                  {classTotals.length === 0 ? (
                    <tr>
                      <td colSpan="7" className="px-5 py-8 text-center text-slate-400">
                        No students or attendance totals for this class.
                      </td>
                    </tr>
                  ) : (
                    classTotals.map((row) => (
                      <tr key={row.student_id} className="hover:bg-[#FAF9F6]/60">
                        <td className="px-5 py-4 font-mono text-xs text-slate-600">
                          {row.student_number}
                        </td>
                        <td className="px-5 py-4 font-medium text-[#141B29]">{row.full_name}</td>
                        <td className="px-5 py-4">{row.total_classes}</td>
                        <td className="px-5 py-4 text-emerald-700 font-medium">{row.present_count}</td>
                        <td className="px-5 py-4 text-rose-700">{row.absent_count}</td>
                        <td className="px-5 py-4 text-amber-700">{row.late_count}</td>
                        <td className="px-5 py-4">
                          <div className="flex items-center gap-2">
                            <div className="w-24 h-2 bg-slate-100 rounded-full overflow-hidden">
                              <div
                                className="h-full bg-[#162B4D] rounded-full"
                                style={{ width: `${row.attendance_percentage}%` }}
                              />
                            </div>
                            <span className="text-xs font-semibold text-[#141B29]">
                              {row.attendance_percentage}%
                            </span>
                          </div>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </motion.div>
        </div>
      )}
    </div>
  );
}

