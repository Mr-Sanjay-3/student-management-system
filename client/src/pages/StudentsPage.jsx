import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { UserRound, Pencil, Trash2, Search } from 'lucide-react';
import {
  getStudents,
  updateStudent,
  deleteStudent,
  getStudentProfile,
  saveStudentProfile,
  getCourses,
  getClasses
} from '../api/api';
import Modal from '../components/Modal';
import StatusBadge from '../components/StatusBadge';

export default function StudentsPage() {
  const [students, setStudents] = useState([]);
  const [courses, setCourses] = useState([]);
  const [classes, setClasses] = useState([]);
  const [search, setSearch] = useState('');
  const [message, setMessage] = useState({ type: '', text: '' });

  // Edit Student modal
  const [editModal, setEditModal] = useState(false);
  const [selectedStudentId, setSelectedStudentId] = useState(null);
  const [studentForm, setStudentForm] = useState({
    full_name: '',
    email: '',
    phone: '',
    course_id: '',
    class_id: '',
    status: 'ACTIVE'
  });

  // Profile modal
  const [profileModal, setProfileModal] = useState(false);
  const [profileHeader, setProfileHeader] = useState(null);
  const [profileForm, setProfileForm] = useState({
    date_of_birth: '',
    gender: 'MALE',
    address: '',
    city: '',
    state: '',
    blood_group: '',
    guardian_name: '',
    guardian_phone: ''
  });

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      const [stuRes, courseRes, classRes] = await Promise.all([
        getStudents(),
        getCourses(),
        getClasses()
      ]);
      setStudents(stuRes.data.data || []);
      setCourses(courseRes.data.data || []);
      setClasses(classRes.data.data || []);
    } catch (err) {
      setMessage({ type: 'error', text: 'Failed to load students' });
    }
  };

  const openEditStudent = (stu) => {
    setSelectedStudentId(stu.id);
    setStudentForm({
      full_name: stu.full_name,
      email: stu.email,
      phone: stu.phone || '',
      course_id: stu.course_id,
      class_id: stu.class_id || '',
      status: stu.status
    });
    setEditModal(true);
  };

  const handleSaveStudent = async (e) => {
    e.preventDefault();
    try {
      await updateStudent(selectedStudentId, {
        ...studentForm,
        course_id: Number(studentForm.course_id),
        class_id: studentForm.class_id ? Number(studentForm.class_id) : null
      });
      setMessage({ type: 'success', text: 'Student details updated' });
      setEditModal(false);
      loadData();
    } catch (err) {
      setMessage({ type: 'error', text: err.response?.data?.message || 'Update failed' });
    }
  };

  const handleDeleteStudent = async (id) => {
    if (!window.confirm('Delete this student record?')) return;
    try {
      await deleteStudent(id);
      setMessage({ type: 'success', text: 'Student deleted' });
      loadData();
    } catch (err) {
      setMessage({ type: 'error', text: err.response?.data?.message || 'Delete failed' });
    }
  };

  const openProfile = async (stuId) => {
    try {
      const res = await getStudentProfile(stuId);
      const data = res.data.data;
      setSelectedStudentId(stuId);
      setProfileHeader(data);
      setProfileForm({
        date_of_birth: data.date_of_birth ? String(data.date_of_birth).slice(0, 10) : '',
        gender: data.gender || 'MALE',
        address: data.address || '',
        city: data.city || '',
        state: data.state || '',
        blood_group: data.blood_group || '',
        guardian_name: data.guardian_name || '',
        guardian_phone: data.guardian_phone || ''
      });
      setProfileModal(true);
    } catch (err) {
      setMessage({ type: 'error', text: 'Failed to load student profile' });
    }
  };

  const handleSaveProfile = async (e) => {
    e.preventDefault();
    try {
      await saveStudentProfile(selectedStudentId, profileForm);
      setMessage({ type: 'success', text: 'Student profile saved' });
      setProfileModal(false);
    } catch (err) {
      setMessage({ type: 'error', text: err.response?.data?.message || 'Profile update failed' });
    }
  };

  const filteredStudents = students.filter((s) => {
    const q = search.toLowerCase();
    return (
      s.full_name.toLowerCase().includes(q) ||
      s.student_number.toLowerCase().includes(q) ||
      s.email.toLowerCase().includes(q)
    );
  });

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-semibold text-[#141B29]">Students & Profiles</h1>
          <p className="text-sm text-slate-500 mt-1">
            View student directory, update details, and manage full profiles
          </p>
        </div>

        <div className="relative w-full sm:w-72">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search name, ID, email..."
            className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-white border border-[#E5E3DC] text-sm focus:outline-none focus:border-[#162B4D]"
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
                <th className="px-5 py-3.5 font-medium">ID / Student No</th>
                <th className="px-5 py-3.5 font-medium">Student Name</th>
                <th className="px-5 py-3.5 font-medium">Course & Department</th>
                <th className="px-5 py-3.5 font-medium">Class</th>
                <th className="px-5 py-3.5 font-medium">Status</th>
                <th className="px-5 py-3.5 font-medium text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#EFECE6]">
              {filteredStudents.length === 0 ? (
                <tr>
                  <td colSpan="6" className="px-5 py-8 text-center text-slate-400">
                    No students found.
                  </td>
                </tr>
              ) : (
                filteredStudents.map((stu) => (
                  <tr key={stu.id} className="hover:bg-[#FAF9F6]/60">
                    <td className="px-5 py-4">
                      <p className="font-mono text-xs font-medium text-[#162B4D]">
                        {stu.student_number}
                      </p>
                      <p className="text-xs text-slate-400">ID #{stu.id}</p>
                    </td>
                    <td className="px-5 py-4">
                      <p className="font-medium text-[#141B29]">{stu.full_name}</p>
                      <p className="text-xs text-slate-500">{stu.email} • {stu.phone || '-'}</p>
                    </td>
                    <td className="px-5 py-4">
                      <p className="text-slate-700">{stu.course_name}</p>
                      <p className="text-xs text-slate-400">{stu.department_name}</p>
                    </td>
                    <td className="px-5 py-4 text-slate-600">
                      {stu.class_name ? `${stu.class_name}` : 'Unassigned'}
                    </td>
                    <td className="px-5 py-4">
                      <StatusBadge status={stu.status} />
                    </td>
                    <td className="px-5 py-4 text-right space-x-1.5">
                      <button
                        onClick={() => openProfile(stu.id)}
                        className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-[#EEF2F9] text-[#162B4D] text-xs font-medium hover:bg-[#dfe7f5] cursor-pointer"
                      >
                        <UserRound className="w-3.5 h-3.5" /> Profile
                      </button>
                      <button
                        onClick={() => openEditStudent(stu)}
                        className="p-2 rounded-lg text-slate-500 hover:text-[#162B4D] hover:bg-slate-100 cursor-pointer"
                      >
                        <Pencil className="w-4 h-4" />
                      </button>
                      <button
                        onClick={() => handleDeleteStudent(stu.id)}
                        className="p-2 rounded-lg text-slate-500 hover:text-rose-600 hover:bg-rose-50 cursor-pointer"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </motion.div>

      {/* Edit Student Modal */}
      <Modal isOpen={editModal} onClose={() => setEditModal(false)} title="Edit Student Details">
        <form onSubmit={handleSaveStudent} className="space-y-4">
          <div>
            <label className="block text-xs font-medium text-slate-600 mb-1">Full Name</label>
            <input
              type="text"
              required
              value={studentForm.full_name}
              onChange={(e) => setStudentForm({ ...studentForm, full_name: e.target.value })}
              className="w-full px-3.5 py-2 rounded-xl border border-[#E5E3DC] text-sm"
            />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-medium text-slate-600 mb-1">Email</label>
              <input
                type="email"
                required
                value={studentForm.email}
                onChange={(e) => setStudentForm({ ...studentForm, email: e.target.value })}
                className="w-full px-3.5 py-2 rounded-xl border border-[#E5E3DC] text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-600 mb-1">Phone</label>
              <input
                type="text"
                value={studentForm.phone}
                onChange={(e) => setStudentForm({ ...studentForm, phone: e.target.value })}
                className="w-full px-3.5 py-2 rounded-xl border border-[#E5E3DC] text-sm"
              />
            </div>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-medium text-slate-600 mb-1">Course</label>
              <select
                value={studentForm.course_id}
                onChange={(e) => setStudentForm({ ...studentForm, course_id: e.target.value })}
                className="w-full px-3.5 py-2 rounded-xl border border-[#E5E3DC] text-sm bg-white"
              >
                {courses.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.course_name}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-600 mb-1">Class</label>
              <select
                value={studentForm.class_id}
                onChange={(e) => setStudentForm({ ...studentForm, class_id: e.target.value })}
                className="w-full px-3.5 py-2 rounded-xl border border-[#E5E3DC] text-sm bg-white"
              >
                <option value="">Unassigned</option>
                {classes.map((cls) => (
                  <option key={cls.id} value={cls.id}>
                    {cls.class_name}
                  </option>
                ))}
              </select>
            </div>
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-600 mb-1">Status</label>
            <select
              value={studentForm.status}
              onChange={(e) => setStudentForm({ ...studentForm, status: e.target.value })}
              className="w-full px-3.5 py-2 rounded-xl border border-[#E5E3DC] text-sm bg-white"
            >
              <option value="ACTIVE">ACTIVE</option>
              <option value="INACTIVE">INACTIVE</option>
            </select>
          </div>
          <div className="flex justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={() => setEditModal(false)}
              className="px-4 py-2 rounded-xl border border-[#E5E3DC] text-sm text-slate-600 cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-4 py-2 rounded-xl bg-[#162B4D] text-white text-sm font-medium hover:bg-[#244B8A] cursor-pointer"
            >
              Save Student
            </button>
          </div>
        </form>
      </Modal>

      {/* Student Profile Modal */}
      <Modal
        isOpen={profileModal}
        onClose={() => setProfileModal(false)}
        title="Student Profile"
        maxWidth="max-w-xl"
      >
        {profileHeader && (
          <div className="mb-4 p-4 rounded-xl bg-[#FAF9F6] border border-[#EFECE6]">
            <div className="flex items-center justify-between">
              <div>
                <p className="font-semibold text-[#141B29]">{profileHeader.full_name}</p>
                <p className="text-xs text-slate-500 mt-0.5">
                  {profileHeader.student_number} • {profileHeader.course_name} ({profileHeader.department_name})
                </p>
              </div>
              <StatusBadge status={profileHeader.status} />
            </div>
          </div>
        )}

        <form onSubmit={handleSaveProfile} className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div>
              <label className="block text-xs font-medium text-slate-600 mb-1">Date of Birth</label>
              <input
                type="date"
                value={profileForm.date_of_birth}
                onChange={(e) => setProfileForm({ ...profileForm, date_of_birth: e.target.value })}
                className="w-full px-3 py-2 rounded-xl border border-[#E5E3DC] text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-600 mb-1">Gender</label>
              <select
                value={profileForm.gender}
                onChange={(e) => setProfileForm({ ...profileForm, gender: e.target.value })}
                className="w-full px-3 py-2 rounded-xl border border-[#E5E3DC] text-sm bg-white"
              >
                <option value="MALE">MALE</option>
                <option value="FEMALE">FEMALE</option>
                <option value="OTHER">OTHER</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-600 mb-1">Blood Group</label>
              <input
                type="text"
                value={profileForm.blood_group}
                onChange={(e) => setProfileForm({ ...profileForm, blood_group: e.target.value })}
                placeholder="e.g. O+"
                className="w-full px-3 py-2 rounded-xl border border-[#E5E3DC] text-sm"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-medium text-slate-600 mb-1">City</label>
              <input
                type="text"
                value={profileForm.city}
                onChange={(e) => setProfileForm({ ...profileForm, city: e.target.value })}
                className="w-full px-3 py-2 rounded-xl border border-[#E5E3DC] text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-600 mb-1">State</label>
              <input
                type="text"
                value={profileForm.state}
                onChange={(e) => setProfileForm({ ...profileForm, state: e.target.value })}
                className="w-full px-3 py-2 rounded-xl border border-[#E5E3DC] text-sm"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-medium text-slate-600 mb-1">Address</label>
            <textarea
              rows="2"
              value={profileForm.address}
              onChange={(e) => setProfileForm({ ...profileForm, address: e.target.value })}
              className="w-full px-3 py-2 rounded-xl border border-[#E5E3DC] text-sm"
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-medium text-slate-600 mb-1">Guardian Name</label>
              <input
                type="text"
                value={profileForm.guardian_name}
                onChange={(e) => setProfileForm({ ...profileForm, guardian_name: e.target.value })}
                className="w-full px-3 py-2 rounded-xl border border-[#E5E3DC] text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-600 mb-1">Guardian Phone</label>
              <input
                type="text"
                value={profileForm.guardian_phone}
                onChange={(e) => setProfileForm({ ...profileForm, guardian_phone: e.target.value })}
                className="w-full px-3 py-2 rounded-xl border border-[#E5E3DC] text-sm"
              />
            </div>
          </div>

          <div className="flex justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={() => setProfileModal(false)}
              className="px-4 py-2 rounded-xl border border-[#E5E3DC] text-sm text-slate-600 cursor-pointer"
            >
              Close
            </button>
            <button
              type="submit"
              className="px-4 py-2 rounded-xl bg-[#162B4D] text-white text-sm font-medium hover:bg-[#244B8A] cursor-pointer"
            >
              Save Profile
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
}

