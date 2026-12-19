import { useState, useEffect } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { complianceService } from '../services/complianceService'

const STATUSES = ['PENDING', 'IN_PROGRESS', 'COMPLETED', 'OVERDUE', 'NOT_STARTED']
const PRIORITIES = ['LOW', 'MEDIUM', 'HIGH', 'CRITICAL']
const FREQUENCIES = ['ANNUAL', 'HALF_YEARLY', 'QUARTERLY', 'MONTHLY', 'ONE_TIME']

const EMPTY = {
  title: '',
  sectionNumber: '',
  complianceType: '',
  description: '',
  status: 'PENDING',
  priority: 'MEDIUM',
  dueDate: '',
  filingFrequency: 'ANNUAL',
  assignedTo: '',
  companyName: '',
  penaltyAmount: '',
  remarks: '',
}

export default function RecordFormPage() {
  const { id } = useParams()
  const navigate = useNavigate()
  const isEdit = Boolean(id)

  const [form, setForm] = useState(EMPTY)
  const [errors, setErrors] = useState({})
  const [loading, setLoading] = useState(false)
  const [fetchLoading, setFetchLoading] = useState(isEdit)

  useEffect(() => {
    if (isEdit) {
      complianceService.getById(id)
        .then(res => {
          const data = res.data
          setForm({
            title: data.title || '',
            sectionNumber: data.sectionNumber || '',
            complianceType: data.complianceType || '',
            description: data.description || '',
            status: data.status || 'PENDING',
            priority: data.priority || 'MEDIUM',
            dueDate: data.dueDate || '',
            filingFrequency: data.filingFrequency || 'ANNUAL',
            assignedTo: data.assignedTo || '',
            companyName: data.companyName || '',
            penaltyAmount: data.penaltyAmount ?? '',
            remarks: data.remarks || '',
          })
        })
        .catch(() => alert('Failed to load record'))
        .finally(() => setFetchLoading(false))
    }
  }, [id, isEdit])

  const validate = () => {
    const e = {}
    if (!form.title.trim()) e.title = 'Title is required'
    if (!form.dueDate) e.dueDate = 'Due date is required'
    setErrors(e)
    return Object.keys(e).length === 0
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (!validate()) return
    setLoading(true)
    try {
      const payload = {
        ...form,
        penaltyAmount: form.penaltyAmount === '' ? null : Number(form.penaltyAmount),
      }
      if (isEdit) {
        await complianceService.update(id, payload)
      } else {
        await complianceService.create(payload)
      }
      navigate('/records')
    } catch (err) {
      const msg = err.response?.data?.message || err.response?.data || 'Save failed.'
      alert(msg)
    } finally {
      setLoading(false)
    }
  }

  const set = (field) => (e) => {
    setForm(f => ({ ...f, [field]: e.target.value }))
    if (errors[field]) setErrors(er => ({ ...er, [field]: '' }))
  }

  if (fetchLoading) return <div className="card p-8 text-center animate-pulse text-slate-400">Loading...</div>

  return (
    <div className="max-w-2xl">
      <div className="mb-6">
        <button onClick={() => navigate('/records')} className="text-sm text-slate-400 hover:text-slate-600 mb-2">
          ← Back to Records
        </button>
        <h1 className="text-2xl font-display text-slate-800">
          {isEdit ? 'Edit Record' : 'New Compliance Record'}
        </h1>
      </div>

      <div className="card p-6">
        <form onSubmit={handleSubmit} className="space-y-5">

          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">Title *</label>
            <input type="text" className={`input-field ${errors.title ? 'border-red-400' : ''}`}
              value={form.title} onChange={set('title')} placeholder="e.g. Annual General Meeting Filing" />
            {errors.title && <p className="text-xs text-red-600 mt-1">{errors.title}</p>}
          </div>

          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">Company Name</label>
            <input type="text" className="input-field" value={form.companyName}
              onChange={set('companyName')} placeholder="e.g. Infosys Limited" />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">Section Number</label>
              <input type="text" className="input-field" value={form.sectionNumber}
                onChange={set('sectionNumber')} placeholder="e.g. Section 96" />
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">Compliance Type</label>
              <input type="text" className="input-field" value={form.complianceType}
                onChange={set('complianceType')} placeholder="e.g. Annual Filing" />
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">Description</label>
            <textarea rows={3} className="input-field resize-none" value={form.description}
              onChange={set('description')} placeholder="Brief description..." />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">Status</label>
              <select className="input-field" value={form.status} onChange={set('status')}>
                {STATUSES.map(s => <option key={s} value={s}>{s.replace('_', ' ')}</option>)}
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">Priority</label>
              <select className="input-field" value={form.priority} onChange={set('priority')}>
                {PRIORITIES.map(p => <option key={p} value={p}>{p}</option>)}
              </select>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">Due Date *</label>
              <input type="date" className={`input-field ${errors.dueDate ? 'border-red-400' : ''}`}
                value={form.dueDate} onChange={set('dueDate')} />
              {errors.dueDate && <p className="text-xs text-red-600 mt-1">{errors.dueDate}</p>}
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">Filing Frequency</label>
              <select className="input-field" value={form.filingFrequency} onChange={set('filingFrequency')}>
                {FREQUENCIES.map(f => <option key={f} value={f}>{f}</option>)}
              </select>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">Assigned To</label>
              <input type="text" className="input-field" value={form.assignedTo}
                onChange={set('assignedTo')} placeholder="e.g. manager@company.com" />
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">Penalty Amount (₹)</label>
              <input type="number" min="0" className="input-field" value={form.penaltyAmount}
                onChange={set('penaltyAmount')} placeholder="e.g. 50000" />
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">Remarks</label>
            <textarea rows={2} className="input-field resize-none" value={form.remarks}
              onChange={set('remarks')} placeholder="Any additional notes..." />
          </div>

          <div className="flex gap-3 pt-2">
            <button type="submit" className="btn-primary" disabled={loading}>
              {loading ? 'Saving...' : (isEdit ? 'Update Record' : 'Create Record')}
            </button>
            <button type="button" className="btn-secondary" onClick={() => navigate('/records')}>
              Cancel
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}