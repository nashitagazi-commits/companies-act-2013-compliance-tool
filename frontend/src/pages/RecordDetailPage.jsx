import { useState, useEffect } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { complianceService } from '../services/complianceService'
import StatusBadge from '../components/StatusBadge'
import AiPanel from '../components/AiPanel'
import { useAuth } from '../context/AuthContext'

function Field({ label, value }) {
  return (
    <div>
      <dt className="text-xs font-medium text-slate-400 uppercase tracking-wide">{label}</dt>
      <dd className="mt-1 text-sm text-slate-700">{value || '—'}</dd>
    </div>
  )
}

export default function RecordDetailPage() {
  const { id } = useParams()
  const navigate = useNavigate()
  const { hasRole } = useAuth()
  const [record, setRecord] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    complianceService.getById(id)
      .then(res => setRecord(res.data))
      .catch(() => setError('Record not found'))
      .finally(() => setLoading(false))
  }, [id])

  if (loading) return (
    <div className="space-y-4 animate-pulse">
      <div className="h-8 w-64 bg-slate-200 rounded"/>
      <div className="h-48 bg-slate-200 rounded-xl"/>
    </div>
  )

  if (error) return (
    <div className="card p-8 text-center">
      <div className="text-4xl mb-3">⚠️</div>
      <p className="text-slate-600">{error}</p>
      <button onClick={() => navigate('/records')} className="btn-secondary mt-4">← Back</button>
    </div>
  )

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-start justify-between gap-4">
        <div>
          <button onClick={() => navigate('/records')} className="text-sm text-slate-400 hover:text-slate-600 mb-2 flex items-center gap-1">
            ← Back to records
          </button>
          <h1 className="text-2xl font-display text-slate-800">{record.title}</h1>
          <div className="flex items-center gap-3 mt-2">
            <StatusBadge status={record.status} />
            {record.complianceScore != null && (
              <span className="text-sm text-slate-500">Score: <strong>{record.complianceScore}%</strong></span>
            )}
          </div>
        </div>
        {(hasRole('ROLE_MANAGER') || hasRole('ROLE_ADMIN')) && (
          <button
            onClick={() => navigate(`/records/${id}/edit`)}
            className="btn-primary shrink-0"
          >
            Edit Record
          </button>
        )}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Details */}
        <div className="lg:col-span-2 space-y-4">
          <div className="card p-5">
            <h2 className="text-sm font-semibold text-slate-700 mb-4">Record Details</h2>
            <dl className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <Field label="Section" value={record.section} />
              <Field label="Act Reference" value={record.actReference} />
              <Field label="Due Date" value={record.dueDate} />
              <Field label="Filing Frequency" value={record.filingFrequency} />
              <Field label="Responsible Person" value={record.responsiblePerson} />
              <Field label="Created At" value={record.createdAt} />
            </dl>
            {record.description && (
              <div className="mt-4 pt-4 border-t border-slate-100">
                <dt className="text-xs font-medium text-slate-400 uppercase tracking-wide mb-1">Description</dt>
                <dd className="text-sm text-slate-700 leading-relaxed">{record.description}</dd>
              </div>
            )}
            {record.aiDescription && (
              <div className="mt-4 pt-4 border-t border-slate-100">
                <dt className="text-xs font-medium text-slate-400 uppercase tracking-wide mb-1">AI Description</dt>
                <dd className="text-sm text-slate-600 leading-relaxed bg-blue-50 p-3 rounded-lg">{record.aiDescription}</dd>
              </div>
            )}
          </div>

          {/* Score bar */}
          {record.complianceScore != null && (
            <div className="card p-5">
              <h2 className="text-sm font-semibold text-slate-700 mb-3">Compliance Score</h2>
              <div className="flex items-center gap-4">
                <div className="flex-1 h-3 bg-slate-100 rounded-full overflow-hidden">
                  <div
                    className={`h-full rounded-full transition-all ${
                      record.complianceScore >= 80 ? 'bg-green-500' :
                      record.complianceScore >= 50 ? 'bg-amber-500' : 'bg-red-500'
                    }`}
                    style={{ width: `${record.complianceScore}%` }}
                  />
                </div>
                <span className="text-2xl font-bold text-slate-700 w-16 text-right">{record.complianceScore}%</span>
              </div>
            </div>
          )}
        </div>

        {/* AI Panel */}
        <div>
          <AiPanel recordId={id} />
        </div>
      </div>
    </div>
  )
}