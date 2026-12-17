import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { Plus, Pencil, Trash2 } from 'lucide-react';
import {
  getDepartments,
  createDepartment,
  updateDepartment,
  deleteDepartment
} from '../api/api';
import Modal from '../components/Modal';

export default function DepartmentsPage({ isAdmin = true }) {
  const [departments, setDepartments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState({ department_name: '', department_code: '' });
  const [message, setMessage] = useState({ type: '', text: '' });

  useEffect(() => {
    fetchDepartments();
  }, []);

  const fetchDepartments = async () => {
    setLoading(true);
    try {
      const res = await getDepartments();
      setDepartments(res.data.data || []);
    } catch (err) {
      setMessage({ type: 'error', text: err.response?.data?.message || 'Failed to load departments' });
    } finally {
      setLoading(false);
    }
  };

  const openCreateModal = () => {
    setEditingId(null);
    setForm({ department_name: '', department_code: '' });
    setModalOpen(true);
  };

  const openEditModal = (dept) => {
    setEditingId(dept.id);
    setForm({
      department_name: dept.department_name,
      department_code: dept.department_code
    });
    setModalOpen(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setMessage({ type: '', text: '' });
    try {
      if (editingId) {
        await updateDepartment(editingId, form);
        setMessage({ type: 'success', text: 'Department updated successfully' });
      } else {
        await createDepartment(form);
        setMessage({ type: 'success', text: 'Department created successfully' });
      }
      setModalOpen(false);
      fetchDepartments();
    } catch (err) {
      setMessage({ type: 'error', text: err.response?.data?.message || 'Action failed' });
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this department?')) return;
    try {
      await deleteDepartment(id);
      setMessage({ type: 'success', text: 'Department deleted' });
      fetchDepartments();
    } catch (err) {
      setMessage({ type: 'error', text: err.response?.data?.message || 'Delete failed' });
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-semibold text-[#141B29]">Departments</h1>
          <p className="text-sm text-slate-500 mt-1">Manage academic departments and codes</p>
        </div>
        {isAdmin && (
          <button
            onClick={openCreateModal}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#162B4D] text-white text-sm font-medium hover:bg-[#244B8A] transition-colors cursor-pointer"
          >
            <Plus className="w-4 h-4" /> Add Department
          </button>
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

      <motion.div
        initial={{ opacity: 0, y: 8 }}
        animate={{ opacity: 1, y: 0 }}
        className="bg-white rounded-2xl border border-[#E5E3DC] overflow-hidden"
      >
        <div className="overflow-x-auto">
          <table className="w-full text-sm text-left">
            <thead className="bg-[#FAF9F6] text-slate-500 text-xs uppercase border-b border-[#EFECE6]">
              <tr>
                <th className="px-6 py-3.5 font-medium">ID</th>
                <th className="px-6 py-3.5 font-medium">Department Name</th>
                <th className="px-6 py-3.5 font-medium">Code</th>
                <th className="px-6 py-3.5 font-medium text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#EFECE6]">
              {loading ? (
                <tr>
                  <td colSpan="4" className="px-6 py-8 text-center text-slate-400">
                    Loading departments...
                  </td>
                </tr>
              ) : departments.length === 0 ? (
                <tr>
                  <td colSpan="4" className="px-6 py-8 text-center text-slate-400">
                    No departments added yet.
                  </td>
                </tr>
              ) : (
                departments.map((dept) => (
                  <tr key={dept.id} className="hover:bg-[#FAF9F6]/60">
                    <td className="px-6 py-4 text-slate-500">#{dept.id}</td>
                    <td className="px-6 py-4 font-medium text-[#141B29]">{dept.department_name}</td>
                    <td className="px-6 py-4">
                      <span className="px-2.5 py-1 rounded-lg bg-[#EEF2F9] text-[#162B4D] font-mono text-xs font-medium">
                        {dept.department_code}
                      </span>
                    </td>
                    <td className="px-6 py-4 text-right space-x-2">
                      {isAdmin ? (
                        <>
                          <button
                            onClick={() => openEditModal(dept)}
                            className="p-2 rounded-lg text-slate-500 hover:text-[#162B4D] hover:bg-slate-100 cursor-pointer"
                          >
                            <Pencil className="w-4 h-4" />
                          </button>
                          <button
                            onClick={() => handleDelete(dept.id)}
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

      <Modal
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editingId ? 'Edit Department' : 'Add Department'}
      >
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-xs font-medium text-slate-600 mb-1.5">
              Department Name
            </label>
            <input
              type="text"
              required
              value={form.department_name}
              onChange={(e) => setForm({ ...form, department_name: e.target.value })}
              placeholder="e.g. Computer Science"
              className="w-full px-3.5 py-2.5 rounded-xl border border-[#E5E3DC] text-sm focus:outline-none focus:border-[#162B4D]"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-600 mb-1.5">
              Department Code
            </label>
            <input
              type="text"
              required
              value={form.department_code}
              onChange={(e) => setForm({ ...form, department_code: e.target.value })}
              placeholder="e.g. CS"
              className="w-full px-3.5 py-2.5 rounded-xl border border-[#E5E3DC] text-sm focus:outline-none focus:border-[#162B4D]"
            />
          </div>
          <div className="flex justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={() => setModalOpen(false)}
              className="px-4 py-2 rounded-xl border border-[#E5E3DC] text-sm text-slate-600 hover:bg-slate-50 cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-4 py-2 rounded-xl bg-[#162B4D] text-white text-sm font-medium hover:bg-[#244B8A] cursor-pointer"
            >
              {editingId ? 'Save Changes' : 'Create Department'}
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
}

