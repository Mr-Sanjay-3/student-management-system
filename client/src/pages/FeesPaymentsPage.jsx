import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { Plus, IndianRupee, Trash2 } from 'lucide-react';
import {
  getCourses,
  getStudents,
  getFeeStructures,
  createFeeStructure,
  deleteFeeStructure,
  getStudentFees,
  assignFeeToStudent,
  deleteStudentFee,
  getPayments,
  recordPayment
} from '../api/api';
import Modal from '../components/Modal';
import StatusBadge from '../components/StatusBadge';

export default function FeesPaymentsPage({ isAdmin = true }) {
  const [tab, setTab] = useState('studentFees');
  const [courses, setCourses] = useState([]);
  const [students, setStudents] = useState([]);
  const [structures, setStructures] = useState([]);
  const [studentFees, setStudentFees] = useState([]);
  const [payments, setPayments] = useState([]);
  const [message, setMessage] = useState({ type: '', text: '' });

  // Structure modal
  const [structureModal, setStructureModal] = useState(false);
  const [structureForm, setStructureForm] = useState({
    course_id: '',
    fee_title: '',
    amount: '',
    due_date: ''
  });

  // Assign fee modal
  const [assignModal, setAssignModal] = useState(false);
  const [assignForm, setAssignForm] = useState({
    student_id: '',
    fee_structure_id: '',
    fee_title: '',
    total_amount: '',
    due_date: ''
  });

  // Payment modal
  const [payModal, setPayModal] = useState(false);
  const [payForm, setPayForm] = useState({
    student_id: '',
    student_fee_id: '',
    amount_paid: '',
    payment_method: 'UPI',
    payment_date: new Date().toISOString().split('T')[0],
    remarks: ''
  });

  useEffect(() => {
    loadAll();
  }, []);

  const loadAll = async () => {
    try {
      const [courseRes, stuRes, strRes, feeRes, payRes] = await Promise.all([
        getCourses(),
        isAdmin ? getStudents() : Promise.resolve({ data: { data: [] } }),
        getFeeStructures(),
        getStudentFees(),
        getPayments()
      ]);
      const courseList = courseRes.data.data || [];
      const stuList = stuRes.data.data || [];
      setCourses(courseList);
      setStudents(stuList);
      setStructures(strRes.data.data || []);
      setStudentFees(feeRes.data.data || []);
      setPayments(payRes.data.data || []);
    } catch (err) {
      setMessage({ type: 'error', text: 'Failed to load fees and payments' });
    }
  };

  const handleCreateStructure = async (e) => {
    e.preventDefault();
    try {
      await createFeeStructure({
        ...structureForm,
        course_id: Number(structureForm.course_id),
        amount: Number(structureForm.amount),
        due_date: structureForm.due_date || null
      });
      setMessage({ type: 'success', text: 'Fee structure created' });
      setStructureModal(false);
      setStructureForm({ course_id: '', fee_title: '', amount: '', due_date: '' });
      loadAll();
    } catch (err) {
      setMessage({ type: 'error', text: err.response?.data?.message || 'Failed to create structure' });
    }
  };

  const handleDeleteStructure = async (id) => {
    if (!window.confirm('Delete this fee structure?')) return;
    try {
      await deleteFeeStructure(id);
      setMessage({ type: 'success', text: 'Fee structure deleted' });
      loadAll();
    } catch (err) {
      setMessage({ type: 'error', text: err.response?.data?.message || 'Delete failed' });
    }
  };

  const handleAssignFee = async (e) => {
    e.preventDefault();
    try {
      const payload = {
        student_id: Number(assignForm.student_id)
      };
      if (assignForm.fee_structure_id) {
        payload.fee_structure_id = Number(assignForm.fee_structure_id);
      } else {
        payload.fee_title = assignForm.fee_title;
        payload.total_amount = Number(assignForm.total_amount);
        payload.due_date = assignForm.due_date || null;
      }
      await assignFeeToStudent(payload);
      setMessage({ type: 'success', text: 'Fee assigned to student' });
      setAssignModal(false);
      setAssignForm({
        student_id: '',
        fee_structure_id: '',
        fee_title: '',
        total_amount: '',
        due_date: ''
      });
      loadAll();
    } catch (err) {
      setMessage({ type: 'error', text: err.response?.data?.message || 'Failed to assign fee' });
    }
  };

  const handleDeleteStudentFee = async (id) => {
    if (!window.confirm('Delete this student fee record?')) return;
    try {
      await deleteStudentFee(id);
      setMessage({ type: 'success', text: 'Student fee removed' });
      loadAll();
    } catch (err) {
      setMessage({ type: 'error', text: err.response?.data?.message || 'Delete failed' });
    }
  };

  const openPayModal = (fee) => {
    const remaining = Number(fee.total_amount) - Number(fee.paid_amount);
    setPayForm({
      student_id: fee.student_id,
      student_fee_id: fee.id,
      amount_paid: remaining > 0 ? remaining : '',
      payment_method: 'UPI',
      payment_date: new Date().toISOString().split('T')[0],
      remarks: ''
    });
    setPayModal(true);
  };

  const handleRecordPayment = async (e) => {
    e.preventDefault();
    try {
      const res = await recordPayment({
        ...payForm,
        student_id: Number(payForm.student_id),
        student_fee_id: Number(payForm.student_fee_id),
        amount_paid: Number(payForm.amount_paid)
      });
      setMessage({
        type: 'success',
        text: `Payment recorded (${res.data.data.receipt_number})`
      });
      setPayModal(false);
      loadAll();
    } catch (err) {
      setMessage({ type: 'error', text: err.response?.data?.message || 'Payment failed' });
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-semibold text-[#141B29]">Fees & Payment Records</h1>
          <p className="text-sm text-slate-500 mt-1">
            Manage course fee plans, student dues, and payment receipts
          </p>
        </div>

        {isAdmin && (
          <div className="flex flex-wrap gap-2">
            <button
              onClick={() => setAssignModal(true)}
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#162B4D] text-white text-sm font-medium hover:bg-[#244B8A] cursor-pointer"
            >
              <Plus className="w-4 h-4" /> Assign Fee
            </button>
            <button
              onClick={() => setStructureModal(true)}
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-white border border-[#E5E3DC] text-[#141B29] text-sm font-medium hover:bg-slate-50 cursor-pointer"
            >
              <Plus className="w-4 h-4" /> New Fee Plan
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
        {[
          { id: 'studentFees', label: `Student Fees (${studentFees.length})` },
          { id: 'payments', label: `Payment Records (${payments.length})` },
          { id: 'structures', label: `Fee Structures (${structures.length})` }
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

      {tab === 'studentFees' && (
        <motion.div
          key="studentFees"
          initial={{ opacity: 0, y: 6 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-white rounded-2xl border border-[#E5E3DC] overflow-hidden"
        >
          <div className="overflow-x-auto">
            <table className="w-full text-sm text-left">
              <thead className="bg-[#FAF9F6] text-slate-500 text-xs uppercase border-b border-[#EFECE6]">
                <tr>
                  <th className="px-5 py-3.5 font-medium">Student</th>
                  <th className="px-5 py-3.5 font-medium">Fee Title</th>
                  <th className="px-5 py-3.5 font-medium">Total</th>
                  <th className="px-5 py-3.5 font-medium">Paid</th>
                  <th className="px-5 py-3.5 font-medium">Balance</th>
                  <th className="px-5 py-3.5 font-medium">Status</th>
                  <th className="px-5 py-3.5 font-medium text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#EFECE6]">
                {studentFees.length === 0 ? (
                  <tr>
                    <td colSpan="7" className="px-5 py-8 text-center text-slate-400">
                      No student fee records yet.
                    </td>
                  </tr>
                ) : (
                  studentFees.map((fee) => {
                    const balance = Number(fee.total_amount) - Number(fee.paid_amount);
                    return (
                      <tr key={fee.id} className="hover:bg-[#FAF9F6]/60">
                        <td className="px-5 py-4">
                          <p className="font-medium text-[#141B29]">{fee.full_name}</p>
                          <p className="text-xs font-mono text-slate-400">{fee.student_number}</p>
                        </td>
                        <td className="px-5 py-4 text-slate-700">{fee.fee_title}</td>
                        <td className="px-5 py-4 font-medium">₹{Number(fee.total_amount).toLocaleString()}</td>
                        <td className="px-5 py-4 text-emerald-700">₹{Number(fee.paid_amount).toLocaleString()}</td>
                        <td className="px-5 py-4 font-medium text-slate-700">₹{balance.toLocaleString()}</td>
                        <td className="px-5 py-4">
                          <StatusBadge status={fee.status} />
                        </td>
                        <td className="px-5 py-4 text-right space-x-1.5">
                          {fee.status !== 'PAID' && (
                            <button
                              onClick={() => openPayModal(fee)}
                              className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-[#162B4D] text-white text-xs font-medium hover:bg-[#244B8A] cursor-pointer"
                            >
                              <IndianRupee className="w-3.5 h-3.5" /> Pay
                            </button>
                          )}
                          {isAdmin && (
                            <button
                              onClick={() => handleDeleteStudentFee(fee.id)}
                              className="p-2 rounded-lg text-slate-500 hover:text-rose-600 hover:bg-rose-50 cursor-pointer"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          )}
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>
        </motion.div>
      )}

      {tab === 'payments' && (
        <motion.div
          key="payments"
          initial={{ opacity: 0, y: 6 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-white rounded-2xl border border-[#E5E3DC] overflow-hidden"
        >
          <div className="overflow-x-auto">
            <table className="w-full text-sm text-left">
              <thead className="bg-[#FAF9F6] text-slate-500 text-xs uppercase border-b border-[#EFECE6]">
                <tr>
                  <th className="px-5 py-3.5 font-medium">Receipt No</th>
                  <th className="px-5 py-3.5 font-medium">Student</th>
                  <th className="px-5 py-3.5 font-medium">Fee</th>
                  <th className="px-5 py-3.5 font-medium">Amount Paid</th>
                  <th className="px-5 py-3.5 font-medium">Method</th>
                  <th className="px-5 py-3.5 font-medium">Date</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#EFECE6]">
                {payments.length === 0 ? (
                  <tr>
                    <td colSpan="6" className="px-5 py-8 text-center text-slate-400">
                      No payment records yet.
                    </td>
                  </tr>
                ) : (
                  payments.map((pay) => (
                    <tr key={pay.id} className="hover:bg-[#FAF9F6]/60">
                      <td className="px-5 py-4 font-mono text-xs font-medium text-[#162B4D]">
                        {pay.receipt_number}
                      </td>
                      <td className="px-5 py-4">
                        <p className="font-medium text-[#141B29]">{pay.full_name}</p>
                        <p className="text-xs text-slate-400">{pay.student_number}</p>
                      </td>
                      <td className="px-5 py-4 text-slate-600">{pay.fee_title}</td>
                      <td className="px-5 py-4 font-semibold text-emerald-700">
                        ₹{Number(pay.amount_paid).toLocaleString()}
                      </td>
                      <td className="px-5 py-4">
                        <span className="px-2.5 py-0.5 rounded-lg bg-slate-100 text-slate-700 text-xs font-medium">
                          {pay.payment_method}
                        </span>
                      </td>
                      <td className="px-5 py-4 text-slate-600">
                        {String(pay.payment_date).slice(0, 10)}
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </motion.div>
      )}

      {tab === 'structures' && (
        <motion.div
          key="structures"
          initial={{ opacity: 0, y: 6 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-white rounded-2xl border border-[#E5E3DC] overflow-hidden"
        >
          <div className="overflow-x-auto">
            <table className="w-full text-sm text-left">
              <thead className="bg-[#FAF9F6] text-slate-500 text-xs uppercase border-b border-[#EFECE6]">
                <tr>
                  <th className="px-5 py-3.5 font-medium">ID</th>
                  <th className="px-5 py-3.5 font-medium">Course</th>
                  <th className="px-5 py-3.5 font-medium">Fee Title</th>
                  <th className="px-5 py-3.5 font-medium">Amount</th>
                  <th className="px-5 py-3.5 font-medium">Due Date</th>
                  <th className="px-5 py-3.5 font-medium text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#EFECE6]">
                {structures.length === 0 ? (
                  <tr>
                    <td colSpan="6" className="px-5 py-8 text-center text-slate-400">
                      No fee structures created yet.
                    </td>
                  </tr>
                ) : (
                  structures.map((str) => (
                    <tr key={str.id} className="hover:bg-[#FAF9F6]/60">
                      <td className="px-5 py-4 text-slate-500">#{str.id}</td>
                      <td className="px-5 py-4 font-medium text-[#141B29]">{str.course_name}</td>
                      <td className="px-5 py-4 text-slate-700">{str.fee_title}</td>
                      <td className="px-5 py-4 font-medium">₹{Number(str.amount).toLocaleString()}</td>
                      <td className="px-5 py-4 text-slate-500">
                        {str.due_date ? String(str.due_date).slice(0, 10) : '-'}
                      </td>
                      <td className="px-5 py-4 text-right">
                        {isAdmin ? (
                          <button
                            onClick={() => handleDeleteStructure(str.id)}
                            className="p-2 rounded-lg text-slate-500 hover:text-rose-600 hover:bg-rose-50 cursor-pointer"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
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

      {/* New Fee Structure Modal */}
      <Modal
        isOpen={structureModal}
        onClose={() => setStructureModal(false)}
        title="New Course Fee Structure"
      >
        <form onSubmit={handleCreateStructure} className="space-y-4">
          <div>
            <label className="block text-xs font-medium text-slate-600 mb-1">Course</label>
            <select
              required
              value={structureForm.course_id}
              onChange={(e) => setStructureForm({ ...structureForm, course_id: e.target.value })}
              className="w-full px-3.5 py-2.5 rounded-xl border border-[#E5E3DC] text-sm bg-white"
            >
              <option value="">Select course</option>
              {courses.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.course_name}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-600 mb-1">Fee Title</label>
            <input
              type="text"
              required
              value={structureForm.fee_title}
              onChange={(e) => setStructureForm({ ...structureForm, fee_title: e.target.value })}
              placeholder="e.g. Semester 1 Tuition Fee"
              className="w-full px-3.5 py-2.5 rounded-xl border border-[#E5E3DC] text-sm"
            />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-medium text-slate-600 mb-1">Amount (₹)</label>
              <input
                type="number"
                required
                min="1"
                value={structureForm.amount}
                onChange={(e) => setStructureForm({ ...structureForm, amount: e.target.value })}
                className="w-full px-3.5 py-2.5 rounded-xl border border-[#E5E3DC] text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-600 mb-1">Due Date</label>
              <input
                type="date"
                value={structureForm.due_date}
                onChange={(e) => setStructureForm({ ...structureForm, due_date: e.target.value })}
                className="w-full px-3.5 py-2.5 rounded-xl border border-[#E5E3DC] text-sm"
              />
            </div>
          </div>
          <div className="flex justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={() => setStructureModal(false)}
              className="px-4 py-2 rounded-xl border border-[#E5E3DC] text-sm text-slate-600 cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-4 py-2 rounded-xl bg-[#162B4D] text-white text-sm font-medium hover:bg-[#244B8A] cursor-pointer"
            >
              Create Plan
            </button>
          </div>
        </form>
      </Modal>

      {/* Assign Fee Modal */}
      <Modal
        isOpen={assignModal}
        onClose={() => setAssignModal(false)}
        title="Assign Fee to Student"
      >
        <form onSubmit={handleAssignFee} className="space-y-4">
          <div>
            <label className="block text-xs font-medium text-slate-600 mb-1">Student</label>
            <select
              required
              value={assignForm.student_id}
              onChange={(e) => setAssignForm({ ...assignForm, student_id: e.target.value })}
              className="w-full px-3.5 py-2.5 rounded-xl border border-[#E5E3DC] text-sm bg-white"
            >
              <option value="">Select student</option>
              {students.map((s) => (
                <option key={s.id} value={s.id}>
                  {s.full_name} ({s.student_number})
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-600 mb-1">
              Use Fee Plan (Optional)
            </label>
            <select
              value={assignForm.fee_structure_id}
              onChange={(e) => setAssignForm({ ...assignForm, fee_structure_id: e.target.value })}
              className="w-full px-3.5 py-2.5 rounded-xl border border-[#E5E3DC] text-sm bg-white"
            >
              <option value="">Custom Fee</option>
              {structures.map((str) => (
                <option key={str.id} value={str.id}>
                  {str.fee_title} - ₹{str.amount}
                </option>
              ))}
            </select>
          </div>

          {!assignForm.fee_structure_id && (
            <>
              <div>
                <label className="block text-xs font-medium text-slate-600 mb-1">Fee Title</label>
                <input
                  type="text"
                  required
                  value={assignForm.fee_title}
                  onChange={(e) => setAssignForm({ ...assignForm, fee_title: e.target.value })}
                  placeholder="e.g. Library Fee"
                  className="w-full px-3.5 py-2.5 rounded-xl border border-[#E5E3DC] text-sm"
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-medium text-slate-600 mb-1">Total Amount (₹)</label>
                  <input
                    type="number"
                    required
                    min="1"
                    value={assignForm.total_amount}
                    onChange={(e) => setAssignForm({ ...assignForm, total_amount: e.target.value })}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-[#E5E3DC] text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-600 mb-1">Due Date</label>
                  <input
                    type="date"
                    value={assignForm.due_date}
                    onChange={(e) => setAssignForm({ ...assignForm, due_date: e.target.value })}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-[#E5E3DC] text-sm"
                  />
                </div>
              </div>
            </>
          )}

          <div className="flex justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={() => setAssignModal(false)}
              className="px-4 py-2 rounded-xl border border-[#E5E3DC] text-sm text-slate-600 cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-4 py-2 rounded-xl bg-[#162B4D] text-white text-sm font-medium hover:bg-[#244B8A] cursor-pointer"
            >
              Assign Fee
            </button>
          </div>
        </form>
      </Modal>

      {/* Record Payment Modal */}
      <Modal isOpen={payModal} onClose={() => setPayModal(false)} title="Record Fee Payment">
        <form onSubmit={handleRecordPayment} className="space-y-4">
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-medium text-slate-600 mb-1">Amount Paid (₹)</label>
              <input
                type="number"
                required
                min="1"
                step="0.01"
                value={payForm.amount_paid}
                onChange={(e) => setPayForm({ ...payForm, amount_paid: e.target.value })}
                className="w-full px-3.5 py-2.5 rounded-xl border border-[#E5E3DC] text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-600 mb-1">Method</label>
              <select
                value={payForm.payment_method}
                onChange={(e) => setPayForm({ ...payForm, payment_method: e.target.value })}
                className="w-full px-3.5 py-2.5 rounded-xl border border-[#E5E3DC] text-sm bg-white"
              >
                <option value="UPI">UPI</option>
                <option value="CASH">CASH</option>
                <option value="CARD">CARD</option>
                <option value="BANK_TRANSFER">BANK_TRANSFER</option>
              </select>
            </div>
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-600 mb-1">Payment Date</label>
            <input
              type="date"
              required
              value={payForm.payment_date}
              onChange={(e) => setPayForm({ ...payForm, payment_date: e.target.value })}
              className="w-full px-3.5 py-2.5 rounded-xl border border-[#E5E3DC] text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-600 mb-1">Remarks</label>
            <input
              type="text"
              value={payForm.remarks}
              onChange={(e) => setPayForm({ ...payForm, remarks: e.target.value })}
              placeholder="Optional note"
              className="w-full px-3.5 py-2.5 rounded-xl border border-[#E5E3DC] text-sm"
            />
          </div>
          <div className="flex justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={() => setPayModal(false)}
              className="px-4 py-2 rounded-xl border border-[#E5E3DC] text-sm text-slate-600 cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-4 py-2 rounded-xl bg-[#162B4D] text-white text-sm font-medium hover:bg-[#244B8A] cursor-pointer"
            >
              Save Payment
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
}

