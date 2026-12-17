export default function StatusBadge({ status }) {
  const styles = {
    APPROVED: 'bg-emerald-50 text-emerald-700 border-emerald-200',
    PAID: 'bg-emerald-50 text-emerald-700 border-emerald-200',
    PRESENT: 'bg-emerald-50 text-emerald-700 border-emerald-200',
    ACTIVE: 'bg-emerald-50 text-emerald-700 border-emerald-200',
    PENDING: 'bg-amber-50 text-amber-700 border-amber-200',
    PARTIAL: 'bg-amber-50 text-amber-700 border-amber-200',
    LATE: 'bg-amber-50 text-amber-700 border-amber-200',
    REJECTED: 'bg-rose-50 text-rose-700 border-rose-200',
    ABSENT: 'bg-rose-50 text-rose-700 border-rose-200',
    INACTIVE: 'bg-slate-100 text-slate-600 border-slate-200'
  };

  const badgeClass = styles[status] || 'bg-slate-100 text-slate-700 border-slate-200';

  return (
    <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium border ${badgeClass}`}>
      {status}
    </span>
  );
}

