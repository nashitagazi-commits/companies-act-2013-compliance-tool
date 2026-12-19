import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid,
  Tooltip, ResponsiveContainer, Cell
} from 'recharts'
import api from '../services/api'

const COLORS = ['#22c55e', '#f59e0b', '#ef4444', '#1B4F8A', '#94a3b8']

function KpiCard({ label, value, color }) {
  const border = {
    green:   'border-l-green-500',
    amber:   'border-l-amber-500',
    red:     'border-l-red-500',
    primary: 'border-l-primary-500',
  }[color] || 'border-l-slate-300'

  return (
    <div className={`bg-white rounded-xl border border-slate-100 shadow-sm p-5 border-l-4 ${border}`}>
      <div className="text-xs font-medium text-slate-500 uppercase tracking-wide mb-1">{label}</div>
      <div className="text-3xl font-bold text-slate-800">{value ?? '—'}</div>
    </div>
  )
}

function Skeleton() {
  return (
    <div className="space-y-4 animate-pulse">
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {[1,2,3,4].map(i => <div key={i} className="h-24 bg-slate-200 rounded-xl"/>)}
      </div>
      <div className="h-64 bg-slate-200 rounded-xl"/>
    </div>
  )
}

export default function DashboardPage() {
  const navigate = useNavigate()
  const [stats, setStats]     = useState(null)
  const [overdue, setOverdue] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError]     = useState('')

  useEffect(() => {
    loadDashboard()
  }, [])

  async function loadDashboard() {
    setLoading(true)
    setError('')

    // ── 1. Load stats — try /stats, fall back to computing from /all ─────────
    let statsData = null
    try {
      const res = await api.get('/api/compliance/stats')
      statsData = res.data
    } catch (e1) {
      console.warn('/api/compliance/stats failed:', e1.response?.status, '— computing from /all')
      // Fall back: fetch all records and compute counts ourselves
      try {
        const res = await api.get('/api/compliance/all?page=0&size=1000')
        const records = res.data?.content || res.data || []
        statsData = {
          totalCount:     records.length,
          compliantCount: records.filter(r => r.status === 'COMPLIANT').length,
          pendingCount:   records.filter(r => r.status === 'PENDING' || r.status === 'IN_PROGRESS').length,
          overdueCount:   records.filter(r => r.status === 'OVERDUE').length,
          dueSoonCount:   records.filter(r => {
            if (!r.dueDate) return false
            const diff = (new Date(r.dueDate) - new Date()) / 86400000
            return diff >= 0 && diff <= 30
          }).length,
        }
      } catch (e2) {
        console.error('Could not load records either:', e2.message)
        setError('Could not connect to backend. Is the server running on port 8080?')
      }
    }

    setStats(statsData)

    // ── 2. Load overdue — try /overdue, then filter from /all ────────────────
    try {
      const res = await api.get('/api/compliance/overdue')
      const data = res.data?.content || res.data || []
      setOverdue(Array.isArray(data) ? data : [])
    } catch {
      // try computing overdue from /all
      try {
        const res = await api.get('/api/compliance/all?page=0&size=100')
        const all = res.data?.content || res.data || []
        setOverdue(all.filter(r => r.status === 'OVERDUE').slice(0, 5))
      } catch {
        setOverdue([])
      }
    }

    setLoading(false)
  }

  if (loading) return <Skeleton />

  const chartData = stats ? [
    { name: 'Compliant',   value: stats.compliantCount ?? 0 },
    { name: 'Pending',     value: stats.pendingCount   ?? 0 },
    { name: 'Overdue',     value: stats.overdueCount   ?? 0 },
    { name: 'Due Soon',    value: stats.dueSoonCount    ?? 0 },
  ] : []

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-bold text-slate-800">Dashboard</h1>
        <p className="text-sm text-slate-500 mt-1">Companies Act 2013 — Compliance Overview</p>
      </div>

      {/* Error banner — shown if backend is unreachable but page still renders */}
      {error && (
        <div className="bg-red-50 border border-red-200 text-red-700 rounded-xl p-4 text-sm flex items-start gap-3">
          <span className="text-lg">⚠️</span>
          <div>
            <div className="font-semibold mb-1">Backend error</div>
            <div>{error}</div>
            <button
              onClick={loadDashboard}
              className="mt-2 text-xs underline hover:no-underline"
            >
              Retry
            </button>
          </div>
        </div>
      )}

      {/* KPI Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <KpiCard label="Total Records"  value={stats?.totalCount}     color="primary" />
        <KpiCard label="Compliant"      value={stats?.compliantCount} color="green"   />
        <KpiCard label="Due Soon"       value={stats?.dueSoonCount}   color="amber"   />
        <KpiCard label="Overdue"        value={stats?.overdueCount}   color="red"     />
      </div>

      {/* Chart */}
      {chartData.length > 0 && (
        <div className="bg-white rounded-xl border border-slate-100 shadow-sm p-5">
          <h2 className="text-sm font-semibold text-slate-700 mb-4">
            Compliance Status Breakdown
          </h2>
          <ResponsiveContainer width="100%" height={220}>
            <BarChart data={chartData} barSize={40}>
              <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
              <XAxis dataKey="name" tick={{ fontSize: 12 }} />
              <YAxis tick={{ fontSize: 12 }} allowDecimals={false} />
              <Tooltip />
              <Bar dataKey="value" radius={[4,4,0,0]}>
                {chartData.map((_, i) => (
                  <Cell key={i} fill={COLORS[i]} />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>
      )}

      {/* Overdue table */}
      {overdue.length > 0 && (
        <div className="bg-white rounded-xl border border-slate-100 shadow-sm">
          <div className="p-5 border-b border-slate-100 flex items-center justify-between">
            <h2 className="text-sm font-semibold text-slate-700">
              Overdue Items ({overdue.length})
            </h2>
            <button
              onClick={() => navigate('/records')}
              className="text-xs text-primary-500 hover:underline"
            >
              View all →
            </button>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="bg-slate-50 text-xs text-slate-500 uppercase tracking-wide">
                  <th className="px-4 py-3 text-left">Title</th>
                  <th className="px-4 py-3 text-left hidden md:table-cell">Section</th>
                  <th className="px-4 py-3 text-left hidden md:table-cell">Due Date</th>
                  <th className="px-4 py-3 text-left">Actions</th>
                </tr>
              </thead>
              <tbody>
                {overdue.slice(0, 5).map(r => (
                  <tr
                    key={r.id}
                    className="border-t border-slate-50 hover:bg-slate-50 cursor-pointer"
                    onClick={() => navigate(`/records/${r.id}`)}
                  >
                    <td className="px-4 py-3 font-medium text-slate-800 max-w-xs truncate">
                      {r.title}
                    </td>
                    <td className="px-4 py-3 text-slate-500 hidden md:table-cell">
                      {r.section}
                    </td>
                    <td className="px-4 py-3 text-red-600 font-medium hidden md:table-cell">
                      {r.dueDate}
                    </td>
                    <td className="px-4 py-3">
                      <button
                        onClick={e => { e.stopPropagation(); navigate(`/records/${r.id}`) }}
                        className="text-xs text-primary-500 hover:underline"
                      >
                        View
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Empty state when no overdue */}
      {!error && overdue.length === 0 && (
        <div className="bg-green-50 border border-green-200 rounded-xl p-6 text-center">
          <div className="text-3xl mb-2">✅</div>
          <p className="text-green-700 font-medium">No overdue items!</p>
          <p className="text-sm text-green-600 mt-1">All compliance records are up to date.</p>
        </div>
      )}
    </div>
  )
}