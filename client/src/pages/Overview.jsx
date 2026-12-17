import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import {
  Building2,
  BookOpen,
  FileText,
  Users,
  CreditCard,
  ArrowRight
} from 'lucide-react';
import {
  getDepartments,
  getCourses,
  getClasses,
  getAdmissions,
  getStudents,
  getStudentFees,
  getPayments
} from '../api/api';
import StatusBadge from '../components/StatusBadge';

export default function Overview({ onNavigate, user }) {
  const isAdmin = user?.role === 'ADMIN';
  const [stats, setStats] = useState({
    departments: 0,
    courses: 0,
    classes: 0,
    admissions: 0,
    pendingAdmissions: 0,
    students: 0,
    totalCollected: 0,
    pendingFeesCount: 0
  });
  const [recentAdmissions, setRecentAdmissions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    loadOverview();
  }, []);

  const loadOverview = async () => {
    setLoading(true);
    setError('');
    try {
      const [deptRes, courseRes, classRes, admRes, stuRes, feeRes, payRes] =
        await Promise.all([
          getDepartments(),
          getCourses(),
          getClasses(),
          getAdmissions(),
          isAdmin ? getStudents() : Promise.resolve({ data: { data: [] } }),
          getStudentFees(),
          getPayments()
        ]);

      const admissions = admRes.data.data || [];
      const fees = feeRes.data.data || [];
      const payments = payRes.data.data || [];

      const totalCollected = payments.reduce(
        (sum, p) => sum + Number(p.amount_paid || 0),
        0
      );

      setStats({
        departments: (deptRes.data.data || []).length,
        courses: (courseRes.data.data || []).length,
        classes: (classRes.data.data || []).length,
        admissions: admissions.length,
        pendingAdmissions: admissions.filter((a) => a.status === 'PENDING').length,
        students: (stuRes.data.data || []).length,
        totalCollected,
        pendingFeesCount: fees.filter((f) => f.status !== 'PAID').length
      });

      setRecentAdmissions(admissions.slice(0, 5));
    } catch (err) {
      setError('Could not connect to backend API. Make sure backend server and MySQL are running.');
    } finally {
      setLoading(false);
    }
  };

  const cards = [
    {
      label: isAdmin ? 'Total Students' : 'Signed In As',
      value: isAdmin ? stats.students : user?.role,
      sub: isAdmin ? 'Registered & active' : user?.full_name,
      icon: Users,
      accent: 'bg-[#EEF2F9] text-[#162B4D]',
      tab: isAdmin ? 'students' : 'attendance'
    },
    {
      label: 'Admissions',
      value: stats.admissions,
      sub: `${stats.pendingAdmissions} pending review`,
      icon: FileText,
      accent: 'bg-amber-50 text-amber-700',
      tab: 'admissions'
    },
    {
      label: 'Departments & Courses',
      value: `${stats.departments} / ${stats.courses}`,
      sub: `${stats.classes} active classes`,
      icon: BookOpen,
      accent: 'bg-emerald-50 text-emerald-700',
      tab: 'courses'
    },
    {
      label: 'Fees Collected',
      value: `₹${stats.totalCollected.toLocaleString()}`,
      sub: `${stats.pendingFeesCount} unpaid/partial records`,
      icon: CreditCard,
      accent: 'bg-[#F8F3E8] text-[#9A6B2F]',
      tab: 'fees'
    }
  ];

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-semibold text-[#141B29]">Dashboard Overview</h1>
          <p className="text-sm text-slate-500 mt-1">
            Summary of admissions, students, academics, and fee collections
          </p>
        </div>
        <button
          onClick={loadOverview}
          className="px-4 py-2 text-sm font-medium rounded-xl bg-white border border-[#E5E3DC] text-[#141B29] hover:bg-slate-50 transition-colors cursor-pointer"
        >
          Refresh Data
        </button>
      </div>

      {error && (
        <div className="p-4 rounded-xl bg-rose-50 border border-rose-200 text-sm text-rose-700">
          {error}
        </div>
      )}

      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        {cards.map((card, index) => {
          const Icon = card.icon;
          return (
            <motion.div
              key={card.label}
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.05 }}
              onClick={() => onNavigate(card.tab)}
              className="bg-white rounded-2xl border border-[#E5E3DC] p-5 hover:border-[#162B4D]/30 hover:shadow-sm transition-all cursor-pointer"
            >
              <div className="flex items-start justify-between">
                <div>
                  <p className="text-xs font-medium uppercase tracking-wider text-slate-500">
                    {card.label}
                  </p>
                  <p className="text-2xl font-semibold text-[#141B29] mt-2">
                    {loading ? '...' : card.value}
                  </p>
                  <p className="text-xs text-slate-500 mt-1">{card.sub}</p>
                </div>
                <div className={`w-10 h-10 rounded-xl flex items-center justify-center ${card.accent}`}>
                  <Icon className="w-5 h-5" />
                </div>
              </div>
            </motion.div>
          );
        })}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 bg-white rounded-2xl border border-[#E5E3DC] overflow-hidden">
          <div className="flex items-center justify-between px-6 py-4 border-b border-[#EFECE6]">
            <h2 className="text-base font-semibold text-[#141B29]">Recent Admissions</h2>
            <button
              onClick={() => onNavigate('admissions')}
              className="text-xs font-medium text-[#244B8A] hover:underline flex items-center gap-1 cursor-pointer"
            >
              View all <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-sm text-left">
              <thead className="bg-[#FAF9F6] text-slate-500 text-xs uppercase">
                <tr>
                  <th className="px-6 py-3 font-medium">App No</th>
                  <th className="px-6 py-3 font-medium">Applicant</th>
                  <th className="px-6 py-3 font-medium">Course ID</th>
                  <th className="px-6 py-3 font-medium">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#EFECE6]">
                {recentAdmissions.length === 0 ? (
                  <tr>
                    <td colSpan="4" className="px-6 py-8 text-center text-slate-400">
                      {loading ? 'Loading admissions...' : 'No admission applications yet.'}
                    </td>
                  </tr>
                ) : (
                  recentAdmissions.map((item) => (
                    <tr key={item.id} className="hover:bg-[#FAF9F6]/60">
                      <td className="px-6 py-3.5 font-mono text-xs text-slate-600">
                        {item.application_number}
                      </td>
                      <td className="px-6 py-3.5 font-medium text-[#141B29]">
                        {item.full_name}
                      </td>
                      <td className="px-6 py-3.5 text-slate-600">#{item.course_id}</td>
                      <td className="px-6 py-3.5">
                        <StatusBadge status={item.status} />
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>

        <div className="bg-white rounded-2xl border border-[#E5E3DC] p-6 space-y-4">
          <div className="flex items-center gap-2.5">
            <Building2 className="w-5 h-5 text-[#162B4D]" />
            <h2 className="text-base font-semibold text-[#141B29]">Quick Setup Workflow</h2>
          </div>
          <ol className="space-y-3 text-sm text-slate-600">
            <li className="flex items-start gap-2.5">
              <span className="w-5 h-5 rounded-full bg-[#162B4D] text-white text-xs flex items-center justify-center shrink-0 mt-0.5">
                1
              </span>
              <span>Create <strong>Departments</strong>, then add <strong>Courses & Classes</strong>.</span>
            </li>
            <li className="flex items-start gap-2.5">
              <span className="w-5 h-5 rounded-full bg-[#162B4D] text-white text-xs flex items-center justify-center shrink-0 mt-0.5">
                2
              </span>
              <span>Submit and approve applications in <strong>Admissions</strong>.</span>
            </li>
            <li className="flex items-start gap-2.5">
              <span className="w-5 h-5 rounded-full bg-[#162B4D] text-white text-xs flex items-center justify-center shrink-0 mt-0.5">
                3
              </span>
              <span>Enroll approved applicants in <strong>Student Registration</strong>.</span>
            </li>
            <li className="flex items-start gap-2.5">
              <span className="w-5 h-5 rounded-full bg-[#162B4D] text-white text-xs flex items-center justify-center shrink-0 mt-0.5">
                4
              </span>
              <span>Assign <strong>Fees</strong>, record <strong>Payments</strong>, and mark daily <strong>Attendance</strong>.</span>
            </li>
          </ol>
        </div>
      </div>
    </div>
  );
}

