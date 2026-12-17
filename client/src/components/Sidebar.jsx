import {
  LayoutDashboard,
  FileText,
  UserPlus,
  Users,
  Building2,
  BookOpen,
  CreditCard,
  CalendarCheck,
  GraduationCap,
  LogOut,
  X
} from 'lucide-react';

const navItems = [
  { id: 'overview', label: 'Overview', icon: LayoutDashboard, roles: ['ADMIN', 'STAFF'] },
  { id: 'departments', label: 'Departments', icon: Building2, roles: ['ADMIN', 'STAFF'] },
  { id: 'courses', label: 'Courses & Classes', icon: BookOpen, roles: ['ADMIN', 'STAFF'] },
  { id: 'admissions', label: 'Admissions', icon: FileText, roles: ['ADMIN', 'STAFF'] },
  { id: 'registration', label: 'Student Registration', icon: UserPlus, roles: ['ADMIN'] },
  { id: 'students', label: 'Students & Profiles', icon: Users, roles: ['ADMIN'] },
  { id: 'fees', label: 'Fees & Payments', icon: CreditCard, roles: ['ADMIN', 'STAFF'] },
  { id: 'attendance', label: 'Attendance & Totals', icon: CalendarCheck, roles: ['ADMIN', 'STAFF'] }
];

export default function Sidebar({
  activeTab,
  setActiveTab,
  mobileOpen,
  setMobileOpen,
  user,
  onLogout
}) {
  const visibleItems = navItems.filter((item) => item.roles.includes(user?.role));

  return (
    <>
      {mobileOpen && (
        <div
          onClick={() => setMobileOpen(false)}
          className="fixed inset-0 bg-slate-900/40 z-30 lg:hidden"
        />
      )}

      <aside
        className={`fixed lg:static inset-y-0 left-0 z-40 w-64 bg-[#162B4D] text-slate-100 flex flex-col transition-transform duration-200 ${
          mobileOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'
        }`}
      >
        <div className="flex items-center justify-between px-5 py-5 border-b border-white/10">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-[#C59B4E] text-[#162B4D] flex items-center justify-center shadow-sm">
              <GraduationCap className="w-5 h-5" />
            </div>
            <div>
              <p className="text-sm font-semibold tracking-tight text-white">CampusCore</p>
              <p className="text-[11px] text-slate-300">College Management</p>
            </div>
          </div>
          <button
            onClick={() => setMobileOpen(false)}
            className="lg:hidden p-1 rounded-md text-slate-300 hover:text-white"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <nav className="flex-1 px-3 py-4 space-y-1 overflow-y-auto">
          {visibleItems.map((item) => {
            const Icon = item.icon;
            const isActive = activeTab === item.id;
            return (
              <button
                key={item.id}
                onClick={() => {
                  setActiveTab(item.id);
                  setMobileOpen(false);
                }}
                className={`w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-sm font-medium transition-colors cursor-pointer ${
                  isActive
                    ? 'bg-white text-[#162B4D] shadow-sm'
                    : 'text-slate-300 hover:bg-white/10 hover:text-white'
                }`}
              >
                <Icon className={`w-4 h-4 ${isActive ? 'text-[#162B4D]' : 'text-slate-300'}`} />
                <span>{item.label}</span>
              </button>
            );
          })}
        </nav>

        <div className="p-4 border-t border-white/10 space-y-3">
          <div className="flex items-center justify-between gap-2">
            <div className="min-w-0">
              <p className="text-xs font-medium text-white truncate">{user?.full_name}</p>
              <p className="text-[11px] text-slate-300 truncate">{user?.email}</p>
            </div>
            <span className="px-2 py-0.5 rounded-md bg-[#C59B4E] text-[#162B4D] text-[10px] font-bold shrink-0">
              {user?.role}
            </span>
          </div>
          <button
            onClick={onLogout}
            className="w-full flex items-center justify-center gap-2 px-3 py-2 rounded-xl bg-white/10 hover:bg-white/20 text-xs font-medium text-white transition-colors cursor-pointer"
          >
            <LogOut className="w-3.5 h-3.5" /> Logout
          </button>
        </div>
      </aside>
    </>
  );
}
