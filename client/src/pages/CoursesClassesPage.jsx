import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { Plus, Pencil, Trash2 } from 'lucide-react';
import {
  getDepartments,
  getCourses,
  createCourse,
  updateCourse,
  deleteCourse,
  getClasses,
  createClass,
  updateClass,
  deleteClass
} from '../api/api';
import Modal from '../components/Modal';

export default function CoursesClassesPage({ isAdmin = true }) {
  const [activeSection, setActiveSection] = useState('courses');
  const [departments, setDepartments] = useState([]);
  const [courses, setCourses] = useState([]);
  const [classes, setClasses] = useState([]);
  const [message, setMessage] = useState({ type: '', text: '' });

  // Course modal state
  const [courseModal, setCourseModal] = useState(false);
  const [editingCourseId, setEditingCourseId] = useState(null);
  const [courseForm, setCourseForm] = useState({
    course_name: '',
    course_code: '',
    department_id: '',
    duration_year: 3
  });

  // Class modal state
  const [classModal, setClassModal] = useState(false);
  const [editingClassId, setEditingClassId] = useState(null);
  const [classForm, setClassForm] = useState({
    class_name: '',
    course_id: '',
    semester: 1,
    section: 'A',
    academic_year: '2026-2027'
  });

  useEffect(() => {
    loadAll();
  }, []);

  const loadAll = async () => {
    try {
      const [deptRes, courseRes, classRes] = await Promise.all([
        getDepartments(),
        getCourses(),
        getClasses()
      ]);
      setDepartments(deptRes.data.data || []);
      setCourses(courseRes.data.data || []);
      setClasses(classRes.data.data || []);
    } catch (err) {
      setMessage({ type: 'error', text: 'Failed to load courses and classes' });
    }
  };

  // Course handlers
  const openCourseCreate = () => {
    setEditingCourseId(null);
    setCourseForm({
      course_name: '',
      course_code: '',
      department_id: departments[0]?.id || '',
      duration_year: 3
    });
    setCourseModal(true);
  };

  const openCourseEdit = (course) => {
    setEditingCourseId(course.id);
    setCourseForm({
      course_name: course.course_name,
      course_code: course.course_code,
      department_id: course.department_id,
      duration_year: course.duration_year
    });
    setCourseModal(true);
  };

  const handleCourseSubmit = async (e) => {
    e.preventDefault();
    try {
      if (editingCourseId) {
        await updateCourse(editingCourseId, courseForm);
        setMessage({ type: 'success', text: 'Course updated successfully' });
      } else {
        await createCourse(courseForm);
        setMessage({ type: 'success', text: 'Course created successfully' });
      }
      setCourseModal(false);
      loadAll();
    } catch (err) {
      setMessage({ type: 'error', text: err.response?.data?.message || 'Failed to save course' });
    }
  };

  const handleDeleteCourse = async (id) => {
    if (!window.confirm('Delete this course?')) return;
    try {
      await deleteCourse(id);
      setMessage({ type: 'success', text: 'Course deleted' });
      loadAll();
    } catch (err) {
      setMessage({ type: 'error', text: err.response?.data?.message || 'Delete failed' });
    }
  };

  // Class handlers
  const openClassCreate = () => {
    setEditingClassId(null);
    setClassForm({
      class_name: '',
      course_id: courses[0]?.id || '',
      semester: 1,
      section: 'A',
      academic_year: '2026-2027'
    });
    setClassModal(true);
  };

  const openClassEdit = (cls) => {
    setEditingClassId(cls.id);
    setClassForm({
      class_name: cls.class_name,
      course_id: cls.course_id,
      semester: cls.semester,
      section: cls.section,
      academic_year: cls.academic_year || ''
    });
    setClassModal(true);
  };

  const handleClassSubmit = async (e) => {
    e.preventDefault();
    try {
      if (editingClassId) {
        await updateClass(editingClassId, classForm);
        setMessage({ type: 'success', text: 'Class updated successfully' });
      } else {
        await createClass(classForm);
        setMessage({ type: 'success', text: 'Class created successfully' });
      }
      setClassModal(false);
      loadAll();
    } catch (err) {
      setMessage({ type: 'error', text: err.response?.data?.message || 'Failed to save class' });
    }
  };

  const handleDeleteClass = async (id) => {
    if (!window.confirm('Delete this class?')) return;
    try {
      await deleteClass(id);
      setMessage({ type: 'success', text: 'Class deleted' });
      loadAll();
    } catch (err) {
      setMessage({ type: 'error', text: err.response?.data?.message || 'Delete failed' });
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-semibold text-[#141B29]">Courses & Classes</h1>
          <p className="text-sm text-slate-500 mt-1">Manage degree programs, semesters, and sections</p>
        </div>

        {isAdmin && (
          <div className="flex items-center gap-2">
            <button
              onClick={openCourseCreate}
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#162B4D] text-white text-sm font-medium hover:bg-[#244B8A] cursor-pointer"
            >
              <Plus className="w-4 h-4" /> Add Course
            </button>
            <button
              onClick={openClassCreate}
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-white border border-[#E5E3DC] text-[#141B29] text-sm font-medium hover:bg-slate-50 cursor-pointer"
            >
              <Plus className="w-4 h-4" /> Add Class
            </button>
          </div>
        )}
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
        <button
          onClick={() => setActiveSection('courses')}
          className={`px-4 py-2.5 text-sm font-medium border-b-2 transition-colors cursor-pointer ${
            activeSection === 'courses'
              ? 'border-[#162B4D] text-[#162B4D]'
              : 'border-transparent text-slate-500 hover:text-slate-800'
          }`}
        >
          Courses ({courses.length})
        </button>
        <button
          onClick={() => setActiveSection('classes')}
          className={`px-4 py-2.5 text-sm font-medium border-b-2 transition-colors cursor-pointer ${
            activeSection === 'classes'
              ? 'border-[#162B4D] text-[#162B4D]'
              : 'border-transparent text-slate-500 hover:text-slate-800'
          }`}
        >
          Classes ({classes.length})
        </button>
      </div>

      {activeSection === 'courses' ? (
        <motion.div
          key="courses"
          initial={{ opacity: 0, y: 6 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-white rounded-2xl border border-[#E5E3DC] overflow-hidden"
        >
          <div className="overflow-x-auto">
            <table className="w-full text-sm text-left">
              <thead className="bg-[#FAF9F6] text-slate-500 text-xs uppercase border-b border-[#EFECE6]">
                <tr>
                  <th className="px-6 py-3.5 font-medium">ID</th>
                  <th className="px-6 py-3.5 font-medium">Course Name</th>
                  <th className="px-6 py-3.5 font-medium">Code</th>
                  <th className="px-6 py-3.5 font-medium">Department</th>
                  <th className="px-6 py-3.5 font-medium">Duration</th>
                  <th className="px-6 py-3.5 font-medium text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#EFECE6]">
                {courses.length === 0 ? (
                  <tr>
                    <td colSpan="6" className="px-6 py-8 text-center text-slate-400">
                      No courses found.
                    </td>
                  </tr>
                ) : (
                  courses.map((course) => (
                    <tr key={course.id} className="hover:bg-[#FAF9F6]/60">
                      <td className="px-6 py-4 text-slate-500">#{course.id}</td>
                      <td className="px-6 py-4 font-medium text-[#141B29]">{course.course_name}</td>
                      <td className="px-6 py-4 font-mono text-xs">{course.course_code}</td>
                      <td className="px-6 py-4 text-slate-600">{course.department_name}</td>
                      <td className="px-6 py-4 text-slate-600">{course.duration_year} Years</td>
                      <td className="px-6 py-4 text-right space-x-2">
                        {isAdmin ? (
                          <>
                            <button
                              onClick={() => openCourseEdit(course)}
                              className="p-2 rounded-lg text-slate-500 hover:text-[#162B4D] hover:bg-slate-100 cursor-pointer"
                            >
                              <Pencil className="w-4 h-4" />
                            </button>
                            <button
                              onClick={() => handleDeleteCourse(course.id)}
                              className="p-2 rounded-lg text-slate-500 hover:text-rose-600 hover:bg-rose-50 cursor-pointer"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          </>
                        ) : (
                          <span className="text-xs text-slate-400">View only</span>
                        )}
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </motion.div>
      ) : (
        <motion.div
          key="classes"
          initial={{ opacity: 0, y: 6 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-white rounded-2xl border border-[#E5E3DC] overflow-hidden"
        >
          <div className="overflow-x-auto">
            <table className="w-full text-sm text-left">
              <thead className="bg-[#FAF9F6] text-slate-500 text-xs uppercase border-b border-[#EFECE6]">
                <tr>
                  <th className="px-6 py-3.5 font-medium">ID</th>
                  <th className="px-6 py-3.5 font-medium">Class Name</th>
                  <th className="px-6 py-3.5 font-medium">Course</th>
                  <th className="px-6 py-3.5 font-medium">Semester / Section</th>
                  <th className="px-6 py-3.5 font-medium">Academic Year</th>
                  <th className="px-6 py-3.5 font-medium text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#EFECE6]">
                {classes.length === 0 ? (
                  <tr>
                    <td colSpan="6" className="px-6 py-8 text-center text-slate-400">
                      No classes found.
                    </td>
                  </tr>
                ) : (
                  classes.map((cls) => (
                    <tr key={cls.id} className="hover:bg-[#FAF9F6]/60">
                      <td className="px-6 py-4 text-slate-500">#{cls.id}</td>
                      <td className="px-6 py-4 font-medium text-[#141B29]">{cls.class_name}</td>
                      <td className="px-6 py-4 text-slate-600">{cls.course_name}</td>
                      <td className="px-6 py-4 text-slate-600">
                        Sem {cls.semester} • Sec {cls.section}
                      </td>
                      <td className="px-6 py-4 text-slate-600">{cls.academic_year || '-'}</td>
                      <td className="px-6 py-4 text-right space-x-2">
                        {isAdmin ? (
                          <>
                            <button
                              onClick={() => openClassEdit(cls)}
                              className="p-2 rounded-lg text-slate-500 hover:text-[#162B4D] hover:bg-slate-100 cursor-pointer"
                            >
                              <Pencil className="w-4 h-4" />
                            </button>
                            <button
                              onClick={() => handleDeleteClass(cls.id)}
                              className="p-2 rounded-lg text-slate-500 hover:text-rose-600 hover:bg-rose-50 cursor-pointer"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          </>
                        ) : (
                          <span className="text-xs text-slate-400">View only</span>
                        )}
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </motion.div>
      )}

      {/* Course Modal */}
      <Modal
        isOpen={courseModal}
        onClose={() => setCourseModal(false)}
        title={editingCourseId ? 'Edit Course' : 'Add Course'}
      >
        <form onSubmit={handleCourseSubmit} className="space-y-4">
          <div>
            <label className="block text-xs font-medium text-slate-600 mb-1.5">Course Name</label>
            <input
              type="text"
              required
              value={courseForm.course_name}
              onChange={(e) => setCourseForm({ ...courseForm, course_name: e.target.value })}
              placeholder="e.g. Bachelor of Computer Applications"
              className="w-full px-3.5 py-2.5 rounded-xl border border-[#E5E3DC] text-sm focus:outline-none focus:border-[#162B4D]"
            />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-medium text-slate-600 mb-1.5">Course Code</label>
              <input
                type="text"
                required
                value={courseForm.course_code}
                onChange={(e) => setCourseForm({ ...courseForm, course_code: e.target.value })}
                placeholder="e.g. BCA"
                className="w-full px-3.5 py-2.5 rounded-xl border border-[#E5E3DC] text-sm focus:outline-none focus:border-[#162B4D]"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-600 mb-1.5">Duration (Years)</label>
              <input
                type="number"
                min="1"
                required
                value={courseForm.duration_year}
                onChange={(e) => setCourseForm({ ...courseForm, duration_year: Number(e.target.value) })}
                className="w-full px-3.5 py-2.5 rounded-xl border border-[#E5E3DC] text-sm focus:outline-none focus:border-[#162B4D]"
              />
            </div>
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-600 mb-1.5">Department</label>
            <select
              required
              value={courseForm.department_id}
              onChange={(e) => setCourseForm({ ...courseForm, department_id: Number(e.target.value) })}
              className="w-full px-3.5 py-2.5 rounded-xl border border-[#E5E3DC] text-sm bg-white focus:outline-none focus:border-[#162B4D]"
            >
              <option value="">Select department</option>
              {departments.map((d) => (
                <option key={d.id} value={d.id}>
                  {d.department_name} ({d.department_code})
                </option>
              ))}
            </select>
          </div>
          <div className="flex justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={() => setCourseModal(false)}
              className="px-4 py-2 rounded-xl border border-[#E5E3DC] text-sm text-slate-600 cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-4 py-2 rounded-xl bg-[#162B4D] text-white text-sm font-medium hover:bg-[#244B8A] cursor-pointer"
            >
              {editingCourseId ? 'Save Changes' : 'Create Course'}
            </button>
          </div>
        </form>
      </Modal>

      {/* Class Modal */}
      <Modal
        isOpen={classModal}
        onClose={() => setClassModal(false)}
        title={editingClassId ? 'Edit Class' : 'Add Class'}
      >
        <form onSubmit={handleClassSubmit} className="space-y-4">
          <div>
            <label className="block text-xs font-medium text-slate-600 mb-1.5">Class Name</label>
            <input
              type="text"
              required
              value={classForm.class_name}
              onChange={(e) => setClassForm({ ...classForm, class_name: e.target.value })}
              placeholder="e.g. BCA Sem 1 - A"
              className="w-full px-3.5 py-2.5 rounded-xl border border-[#E5E3DC] text-sm focus:outline-none focus:border-[#162B4D]"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-600 mb-1.5">Course</label>
            <select
              required
              value={classForm.course_id}
              onChange={(e) => setClassForm({ ...classForm, course_id: Number(e.target.value) })}
              className="w-full px-3.5 py-2.5 rounded-xl border border-[#E5E3DC] text-sm bg-white focus:outline-none focus:border-[#162B4D]"
            >
              <option value="">Select course</option>
              {courses.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.course_name} ({c.course_code})
                </option>
              ))}
            </select>
          </div>
          <div className="grid grid-cols-3 gap-3">
            <div>
              <label className="block text-xs font-medium text-slate-600 mb-1.5">Semester</label>
              <input
                type="number"
                min="1"
                required
                value={classForm.semester}
                onChange={(e) => setClassForm({ ...classForm, semester: Number(e.target.value) })}
                className="w-full px-3.5 py-2.5 rounded-xl border border-[#E5E3DC] text-sm focus:outline-none focus:border-[#162B4D]"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-600 mb-1.5">Section</label>
              <input
                type="text"
                value={classForm.section}
                onChange={(e) => setClassForm({ ...classForm, section: e.target.value })}
                className="w-full px-3.5 py-2.5 rounded-xl border border-[#E5E3DC] text-sm focus:outline-none focus:border-[#162B4D]"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-600 mb-1.5">Academic Year</label>
              <input
                type="text"
                value={classForm.academic_year}
                onChange={(e) => setClassForm({ ...classForm, academic_year: e.target.value })}
                placeholder="2026-2027"
                className="w-full px-3.5 py-2.5 rounded-xl border border-[#E5E3DC] text-sm focus:outline-none focus:border-[#162B4D]"
              />
            </div>
          </div>
          <div className="flex justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={() => setClassModal(false)}
              className="px-4 py-2 rounded-xl border border-[#E5E3DC] text-sm text-slate-600 cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-4 py-2 rounded-xl bg-[#162B4D] text-white text-sm font-medium hover:bg-[#244B8A] cursor-pointer"
            >
              {editingClassId ? 'Save Changes' : 'Create Class'}
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
}

