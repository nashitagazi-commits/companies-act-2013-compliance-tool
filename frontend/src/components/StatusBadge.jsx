export default function StatusBadge({ status }) {
  const map = {
    COMPLIANT:   'bg-green-100 text-green-700',
    PENDING:     'bg-amber-100 text-amber-700',
    OVERDUE:     'bg-red-100 text-red-700',
    IN_PROGRESS: 'bg-blue-100 text-blue-700',
    NOT_STARTED: 'bg-slate-100 text-slate-600',
  }
  return (
    <span className={`px-2 py-0.5 rounded-full text-xs font-medium ${map[status] || 'bg-slate-100 text-slate-600'}`}>
      {status?.replace('_', ' ')}
    </span>
  )
}