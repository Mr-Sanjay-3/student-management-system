import { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Menu } from 'lucide-react';
import { getMe } from './api/api';
import Sidebar from './components/Sidebar';
import LoginPage from './pages/LoginPage';
import Overview from './pages/Overview';
import DepartmentsPage from './pages/DepartmentsPage';
import CoursesClassesPage from './pages/CoursesClassesPage';
import AdmissionsPage from './pages/AdmissionsPage';
import RegistrationPage from './pages/RegistrationPage';
import StudentsPage from './pages/StudentsPage';
import FeesPaymentsPage from './pages/FeesPaymentsPage';
import AttendancePage from './pages/AttendancePage';

export default function App() {
  const [user, setUser] = useState(() => {
    const saved = localStorage.getItem('user');
    return saved ? JSON.parse(saved) : null;
  });
  const [checkingAuth, setCheckingAuth] = useState(true);
  const [activeTab, setActiveTab] = useState('overview');
  const [mobileOpen, setMobileOpen] = useState(false);

  useEffect(() => {
    const token = localStorage.getItem('token');
    if (!token) {
      setUser(null);
      setCheckingAuth(false);
      return;
    }

    getMe()
      .then((res) => {
        setUser(res.data.data);
        localStorage.setItem('user', JSON.stringify(res.data.data));
      })
      .catch(() => {
        localStorage.removeItem('token');
        localStorage.removeItem('user');
        setUser(null);
      })
      .finally(() => setCheckingAuth(false));
  }, []);

  const handleLogout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    setUser(null);
    setActiveTab('overview');
  };

  if (checkingAuth) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#F7F6F2] text-sm text-slate-500">
        Checking session...
      </div>
    );
  }

  if (!user) {
    return (
      <LoginPage
        onLoginSuccess={(loggedInUser) => {
          setUser(loggedInUser);
          setActiveTab('overview');
        }}
      />
    );
  }

  const isAdmin = user.role === 'ADMIN';

  const renderPage = () => {
    switch (activeTab) {
      case 'overview':
        return <Overview onNavigate={setActiveTab} user={user} />;
      case 'departments':
        return <DepartmentsPage isAdmin={isAdmin} />;
      case 'courses':
        return <CoursesClassesPage isAdmin={isAdmin} />;
      case 'admissions':
        return <AdmissionsPage isAdmin={isAdmin} />;
      case 'registration':
        return isAdmin ? <RegistrationPage /> : <Overview onNavigate={setActiveTab} user={user} />;
      case 'students':
        return isAdmin ? <StudentsPage /> : <Overview onNavigate={setActiveTab} user={user} />;
      case 'fees':
        return <FeesPaymentsPage isAdmin={isAdmin} />;
      case 'attendance':
        return <AttendancePage isAdmin={isAdmin} />;
      default:
        return <Overview onNavigate={setActiveTab} user={user} />;
    }
  };

  return (
    <div className="min-h-screen flex bg-[#F7F6F2] text-[#141B29]">
      <Sidebar
        activeTab={activeTab}
        setActiveTab={setActiveTab}
        mobileOpen={mobileOpen}
        setMobileOpen={setMobileOpen}
        user={user}
        onLogout={handleLogout}
      />

      <div className="flex-1 flex flex-col min-w-0">
        <header className="lg:hidden flex items-center justify-between px-4 py-3 bg-white border-b border-[#E5E3DC]">
          <button
            onClick={() => setMobileOpen(true)}
            className="p-2 rounded-lg text-slate-600 hover:bg-slate-100"
          >
            <Menu className="w-5 h-5" />
          </button>
          <span className="text-sm font-semibold text-[#162B4D]">CampusCore</span>
          <span className="text-xs font-semibold px-2 py-0.5 rounded bg-[#EEF2F9] text-[#162B4D]">
            {user.role}
          </span>
        </header>

        <main className="flex-1 p-5 sm:p-8 max-w-7xl w-full mx-auto">
          <AnimatePresence mode="wait">
            <motion.div
              key={activeTab}
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -6 }}
              transition={{ duration: 0.16 }}
            >
              {renderPage()}
            </motion.div>
          </AnimatePresence>
        </main>
      </div>
    </div>
  );
}
