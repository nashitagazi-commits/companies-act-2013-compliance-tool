import { useState, useEffect } from 'react'
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
  AreaChart, Area
} from 'recharts'
import { complianceService } from '../services/complianceService'

export default function AnalyticsPage() {
  const [stats, setStats] = useState(null)
  const [records, setRecords] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    Promise.all([
      complianceService.getStats(),
      complianceService.getAll(0, 100)
    ]).then(([statsRes, recordsRes]) => {
      setStats(statsRes.data)
      setRecords(recordsRes.data?.content || recordsRes.data || [])
    }).catch(console.error).finally(() => setLoading(false))
  }, [])

  if (loading) return (
    <div className="space-y-4 animate-pulse">
      {[1,2,3].map(i => <div key={i} className="h-64 bg-slate-200 rounded-xl"/>)}
    </div>
  )

  const statusData = ['COMPLETED','PENDING','IN_PROGRESS','OVERDUE','NOT_STARTED'].map(s => ({
    status: s.replace('_',' '),
    count: records.filter(r => r.status === s).length
  })).filter(d => d.count > 0)

  const freqData = ['ANNUAL','HALF_YEARLY','QUARTERLY','MONTHLY','ONE_TIME'].map(f => ({
    frequency: f.replace('_',' '),
    count: records.filter(r => r.filingFrequency === f).length
  })).filter(d => d.count > 0)

  const scoredRecords = records.filter(r => r.complianceScore != null)
  const scoreBuckets = [
    { range: '0-20', count: scoredRecords.filter(r => r.complianceScore <= 20).length },
    { range: '21-40', count: scoredRecords.filter(r => r.complianceScore > 20 && r.complianceScore <= 40).length },
    { range: '41-60', count: scoredRecords.filter(r => r.complianceScore > 40 && r.complianceScore <= 60).length },
    { range: '61-80', count: scoredRecords.filter(r => r.complianceScore > 60 && r.complianceScore <= 80).length },
    { range: '81-100', count: scoredRecords.filter(r => r.complianceScore > 80).length },
  ]

  const total = stats?.total || 0
  const overdueRate = total ? Math.round((stats?.overdue || 0) / total * 100) : 0
  const compliantRate = total ? Math.round((stats?.completed || 0) / total * 100) : 0

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-display text-slate-800">Analytics</h1>
        <p className="text-sm text-slate-500 mt-1">Compliance trends and insights</p>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {[
          { label: 'Total Records', value: total },
          { label: 'Completed', value: stats?.completed || 0 },
          { label: 'Overdue Rate', value: `${overdueRate}%` },
          { label: 'Compliance Rate', value: `${compliantRate}%` },
        ].map((k) => (
          <div key={k.label} className="card p-5">
            <div className="text-xs text-slate-500 mb-1">{k.label}</div>
            <div className="text-2xl font-bold text-slate-800">{k.value}</div>
          </div>
        ))}
      </div>

      {/* Status breakdown */}
      <div className="card p-5">
        <h2 className="text-sm font-semibold text-slate-700 mb-4">Records by Status</h2>
        <ResponsiveContainer width="100%" height={220}>
          <BarChart data={statusData} barSize={40}>
            <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
            <XAxis dataKey="status" tick={{ fontSize: 11 }} />
            <YAxis tick={{ fontSize: 11 }} allowDecimals={false} />
            <Tooltip />
            <Bar dataKey="count" fill="#1B4F8A" radius={[4,4,0,0]} />
          </BarChart>
        </ResponsiveContainer>
      </div>

      {/* Score distribution + Frequency */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <div className="card p-5">
          <h2 className="text-sm font-semibold text-slate-700 mb-4">Score Distribution</h2>
          <ResponsiveContainer width="100%" height={200}>
            <AreaChart data={scoreBuckets}>
              <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
              <XAxis dataKey="range" tick={{ fontSize: 11 }} />
              <YAxis tick={{ fontSize: 11 }} allowDecimals={false} />
              <Tooltip />
              <Area type="monotone" dataKey="count" stroke="#1B4F8A" fill="#e8eef7" />
            </AreaChart>
          </ResponsiveContainer>
        </div>

        <div className="card p-5">
          <h2 className="text-sm font-semibold text-slate-700 mb-4">Records by Filing Frequency</h2>
          {freqData.length === 0 ? (
            <div className="flex items-center justify-center h-48 text-slate-400 text-sm">
              No filing frequency data available
            </div>
          ) : (
            <ResponsiveContainer width="100%" height={200}>
              <BarChart data={freqData} layout="vertical" barSize={18}>
                <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
                <XAxis type="number" tick={{ fontSize: 11 }} allowDecimals={false} />
                <YAxis type="category" dataKey="frequency" tick={{ fontSize: 10 }} width={80} />
                <Tooltip />
                <Bar dataKey="count" fill="#22c55e" radius={[0,4,4,0]} />
              </BarChart>
            </ResponsiveContainer>
          )}
        </div>
      </div>

      {/* Summary table */}
      <div className="card p-5">
        <h2 className="text-sm font-semibold text-slate-700 mb-4">Status Summary</h2>
        <div className="grid grid-cols-2 lg:grid-cols-5 gap-3">
          {[
            { label: 'Total', value: stats?.total || 0, color: 'bg-slate-100 text-slate-700' },
            { label: 'Completed', value: stats?.completed || 0, color: 'bg-green-100 text-green-700' },
            { label: 'Pending', value: stats?.pending || 0, color: 'bg-amber-100 text-amber-700' },
            { label: 'In Progress', value: stats?.inProgress || 0, color: 'bg-blue-100 text-blue-700' },
            { label: 'Overdue', value: stats?.overdue || 0, color: 'bg-red-100 text-red-700' },
          ].map(item => (
            <div key={item.label} className={`p-3 rounded-lg text-center ${item.color}`}>
              <div className="text-2xl font-bold">{item.value}</div>
              <div className="text-xs mt-1">{item.label}</div>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}