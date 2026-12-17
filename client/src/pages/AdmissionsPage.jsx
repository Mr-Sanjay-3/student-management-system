import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { Plus, Check, X, Trash2 } from 'lucide-react';
import {
  getAdmissions,
  createAdmission,
  updateAdmissionStatus,
  deleteAdmission,
  getCourses
} from '../api/api';
import Modal from '../components/Modal';
import StatusBadge from '../components/StatusBadge';

export default function AdmissionsPage({ isAdmin = true }) {
  const [admissions, setAdmissions] = useState([]);
  const [courses, setCourses] = useState([]);
  const [filterStatus, setFilterStatus] = useState('ALL');
  const [modalOpen, setModalOpen] = useState(false);
  const [message, setMessage] = useState({ type: '', text: '' });
  const [form, setForm] = useState({
    full_name: '',
    email: '',
    phone: '',
    date_of_birth: '',
    gender: 'MALE',
    address: '',
    previous_qualification: '',
    course_id: '',
    percentage: ''
  });

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      const [admRes, courseRes] = await Promise.all([getAdmissions(), getCourses()]);
      setAdmissions(admRes.data.data || []);
      const courseList = courseRes.data.data || [];
      setCourses(courseList);
      if (courseList.length > 0 && !form.course_id) {
        setForm((prev) => ({ ...prev, course_id: courseList[0].id }));
      }
    } catch (err) {
      setMessage({ type: 'error', text: 'Failed to load admission data' });
    }
  };

  const handleCreate = async (e) => {
    e.preventDefault();
    setMessage({ type: '', text: '' });
    try {
      await createAdmission({
        ...form,
        course_id: Number(form.course_id),
        percentage: Number(form.percentage)
      });
      setMessage({ type: 'success', text: 'Admission application submitted' });
      setModalOpen(false);
      setForm({
        full_name: '',
        email: '',
        phone: '',
        date_of_birth: '',
        gender: 'MALE',
        address: '',
        previous_qualification: '',
        course_id: courses[0]?.id || '',
        percentage: ''
      });
      loadData();
    } catch (err) {
      setMessage({ type: 'error', text: err.response?.data?.message || 'Failed to submit application' });
    }
  };

  const handleStatusChange = async (id, status) => {
    try {
      await updateAdmissionStatus(id, status);
      setMessage({ type: 'success', text: `Application marked as ${status}` });
      loadData();
    } catch (err) {
      setMessage({ type: 'error', text: err.response?.data?.message || 'Status update failed' });
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this admission application?')) return;
    try {
      await deleteAdmission(id);
      setMessage({ type: 'success', text: 'Application deleted' });
      loadData();
    } catch (err) {
      setMessage({ type: 'error', text: err.response?.data?.message || 'Delete failed' });
    }
  };

  const getCourseName = (courseId) => {
    const found = courses.find((c) => c.id === courseId);
    return found ? `${found.course_name} (${found.course_code})` : `Course #${courseId}`;
  };

  const filtered =
    filterStatus === 'ALL'
      ? admissions
      : admissions.filter((a) => a.status === filterStatus);

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-semibold text-[#141B29]">Admissions</h1>
          <p className="text-sm text-slate-500 mt-1">
            Review student applications and approve or reject them
          </p>
        </div>
        <button
          onClick={() => setModalOpen(true)}
          className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#162B4D] text-white text-sm font-medium hover:bg-[#244B8A] cursor-pointer"
        >
          <Plus className="w-4 h-4" /> New Application
        </button>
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

      <div className="flex flex-wrap gap-2">
        {['ALL', 'PENDING', 'APPROVED', 'REJECTED'].map((status) => (
          <button
            key={status}
            onClick={() => setFilterStatus(status)}
            className={`px-3.5 py-1.5 rounded-xl text-xs font-medium border transition-colors cursor-pointer ${
              filterStatus === status
                ? 'bg-[#162B4D] text-white border-[#162B4D]'
                : 'bg-white text-slate-600 border-[#E5E3DC] hover:bg-slate-50'
            }`}
          >
            {status}
          </button>
        ))}
      </div>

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
                <th className="px-5 py-3.5 font-medium">Qualification</th>
                <th className="px-5 py-3.5 font-medium">Status</th>
                <th className="px-5 py-3.5 font-medium text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#EFECE6]">
              {filtered.length === 0 ? (
                <tr>
                  <td colSpan="6" className="px-5 py-8 text-center text-slate-400">
                    No applications found.
                  </td>
                </tr>
              ) : (
                filtered.map((app) => (
                  <tr key={app.id} className="hover:bg-[#FAF9F6]/60">
                    <td className="px-5 py-4 font-mono text-xs text-slate-600">
                      {app.application_number}
                    </td>
                    <td className="px-5 py-4">
                      <p className="font-medium text-[#141B29]">{app.full_name}</p>
                      <p className="text-xs text-slate-500">{app.email} • {app.phone}</p>
                    </td>
                    <td className="px-5 py-4 text-slate-600">{getCourseName(app.course_id)}</td>
                    <td className="px-5 py-4 text-slate-600">
                      {app.previous_qualification} ({app.percentage}%)
                    </td>
                    <td className="px-5 py-4">
                      <StatusBadge status={app.status} />
                    </td>
                    <td className="px-5 py-4 text-right space-x-1.5">
                      {isAdmin ? (
                        <>
                          {app.status !== 'APPROVED' && (
                            <button
                              onClick={() => handleStatusChange(app.id, 'APPROVED')}
                              title="Approve"
                              className="p-2 rounded-lg text-emerald-700 bg-emerald-50 hover:bg-emerald-100 cursor-pointer"
                            >
                              <Check className="w-4 h-4" />
                            </button>
                          )}
                          {app.status !== 'REJECTED' && (
                            <button
                              onClick={() => handleStatusChange(app.id, 'REJECTED')}
                              title="Reject"
                              className="p-2 rounded-lg text-amber-700 bg-amber-50 hover:bg-amber-100 cursor-pointer"
                            >
                              <X className="w-4 h-4" />
                            </button>
                          )}
                          <button
                            onClick={() => handleDelete(app.id)}
                            title="Delete"
                            className="p-2 rounded-lg text-slate-500 hover:text-rose-600 hover:bg-rose-50 cursor-pointer"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </>
                      ) : (
                        <span className="text-xs text-slate-400">Admin approval only</span>
                      )}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </motion.div>

      <Modal
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        title="New Admission Application"
        maxWidth="max-w-xl"
      >
        <form onSubmit={handleCreate} className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-medium text-slate-600 mb-1">Full Name</label>
              <input
                type="text"
                required
                value={form.full_name}
                onChange={(e) => setForm({ ...form, full_name: e.target.value })}
                className="w-full px-3.5 py-2 rounded-xl border border-[#E5E3DC] text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-600 mb-1">Email</label>
              <input
                type="email"
                required
                value={form.email}
                onChange={(e) => setForm({ ...form, email: e.target.value })}
                className="w-full px-3.5 py-2 rounded-xl border border-[#E5E3DC] text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-600 mb-1">Phone</label>
              <input
                type="text"
                required
                value={form.phone}
                onChange={(e) => setForm({ ...form, phone: e.target.value })}
                className="w-full px-3.5 py-2 rounded-xl border border-[#E5E3DC] text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-600 mb-1">Date of Birth</label>
              <input
                type="date"
                required
                value={form.date_of_birth}
                onChange={(e) => setForm({ ...form, date_of_birth: e.target.value })}
                className="w-full px-3.5 py-2 rounded-xl border border-[#E5E3DC] text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-600 mb-1">Gender</label>
              <select
                value={form.gender}
                onChange={(e) => setForm({ ...form, gender: e.target.value })}
                className="w-full px-3.5 py-2 rounded-xl border border-[#E5E3DC] text-sm bg-white"
              >
                <option value="MALE">MALE</option>
                <option value="FEMALE">FEMALE</option>
                <option value="OTHER">OTHER</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-600 mb-1">Course</label>
              <select
                required
                value={form.course_id}
                onChange={(e) => setForm({ ...form, course_id: e.target.value })}
                className="w-full px-3.5 py-2 rounded-xl border border-[#E5E3DC] text-sm bg-white"
              >
                <option value="">Select course</option>
                {courses.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.course_name} ({c.course_code})
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-600 mb-1">
                Previous Qualification
              </label>
              <input
                type="text"
                required
                value={form.previous_qualification}
                onChange={(e) => setForm({ ...form, previous_qualification: e.target.value })}
                placeholder="e.g. 12th Science"
                className="w-full px-3.5 py-2 rounded-xl border border-[#E5E3DC] text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-600 mb-1">Percentage</label>
              <input
                type="number"
                step="0.01"
                required
                value={form.percentage}
                onChange={(e) => setForm({ ...form, percentage: e.target.value })}
                className="w-full px-3.5 py-2 rounded-xl border border-[#E5E3DC] text-sm"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-medium text-slate-600 mb-1">Address</label>
            <textarea
              rows="2"
              value={form.address}
              onChange={(e) => setForm({ ...form, address: e.target.value })}
              className="w-full px-3.5 py-2 rounded-xl border border-[#E5E3DC] text-sm"
            />
          </div>

          <div className="flex justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={() => setModalOpen(false)}
              className="px-4 py-2 rounded-xl border border-[#E5E3DC] text-sm text-slate-600 cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-4 py-2 rounded-xl bg-[#162B4D] text-white text-sm font-medium hover:bg-[#244B8A] cursor-pointer"
            >
              Submit Application
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
}

