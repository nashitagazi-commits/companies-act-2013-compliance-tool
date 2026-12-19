import { useState, useEffect, useCallback } from "react"
import { useNavigate } from "react-router-dom"
import { complianceService } from "../services/complianceService"
import { useAuth } from "../context/AuthContext"

const STATUS_OPTIONS = ["", "PENDING", "IN_PROGRESS", "COMPLETED", "OVERDUE", "NOT_STARTED"]

function StatusBadge({ status }) {
  const colors = {
    COMPLETED: "bg-green-100 text-green-700",
    PENDING: "bg-amber-100 text-amber-700",
    OVERDUE: "bg-red-100 text-red-700",
    IN_PROGRESS: "bg-blue-100 text-blue-700",
    NOT_STARTED: "bg-slate-100 text-slate-700",
  }
  return (
    <span className={`px-2 py-0.5 rounded-full text-xs font-medium ${colors[status] || "bg-slate-100 text-slate-700"}`}>
      {status?.replace("_", " ")}
    </span>
  )
}

function useDebounce(value, delay) {
  const [debouncedValue, setDebouncedValue] = useState(value)
  useEffect(() => {
    const timer = setTimeout(() => setDebouncedValue(value), delay)
    return () => clearTimeout(timer)
  }, [value, delay])
  return debouncedValue
}

export default function RecordsPage() {
  const navigate = useNavigate()
  const { user } = useAuth()
  const [records, setRecords] = useState([])
  const [totalPages, setTotalPages] = useState(0)
  const [totalElements, setTotalElements] = useState(0)
  const [page, setPage] = useState(0)
  const [loading, setLoading] = useState(true)
  const [searchInput, setSearchInput] = useState("")
  const [statusFilter, setStatusFilter] = useState("")
  const [exporting, setExporting] = useState(false)

  const debouncedSearch = useDebounce(searchInput, 400)

  const fetchRecords = useCallback(async () => {
    setLoading(true)
    try {
      const res = await complianceService.getAll(page, 10)
      let data = res.data?.content || res.data || []
      if (statusFilter) data = data.filter(r => r.status === statusFilter)
      if (debouncedSearch) data = data.filter(r =>
        r.title?.toLowerCase().includes(debouncedSearch.toLowerCase()) ||
        r.companyName?.toLowerCase().includes(debouncedSearch.toLowerCase())
      )
      setRecords(data)
      setTotalPages(res.data?.totalPages || 1)
      setTotalElements(res.data?.totalElements || data.length)
    } catch (err) {
      console.error(err)
    } finally {
      setLoading(false)
    }
  }, [page, debouncedSearch, statusFilter])

  useEffect(() => { fetchRecords() }, [fetchRecords])

  const handleDelete = async (e, id) => {
    e.stopPropagation()
    if (!confirm("Delete this record?")) return
    await complianceService.delete(id)
    fetchRecords()
  }

  const handleExport = async () => {
    setExporting(true)
    try {
      const res = await complianceService.exportCsv()
      const url = URL.createObjectURL(new Blob([res.data]))
      const a = document.createElement("a")
      a.href = url
      a.download = "compliance-records.csv"
      a.click()
      URL.revokeObjectURL(url)
    } catch (err) {
      alert("Export failed")
    } finally {
      setExporting(false)
    }
  }

  return (
    <div className="space-y-4">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-display text-slate-800">Compliance Records</h1>
          <p className="text-sm text-slate-500 mt-0.5">{totalElements} total records</p>
        </div>
        <div className="flex gap-2">
          <button
            onClick={handleExport}
            disabled={exporting}
            className="btn-secondary text-sm"
          >
            {exporting ? "Exporting..." : "CSV Export"}
          </button>
          {(user?.role === "ADMIN" || user?.role === "MANAGER") && (
            <button onClick={() => navigate("/records/new")} className="btn-primary text-sm">
              + New Record
            </button>
          )}
        </div>
      </div>

      <div className="card p-4 flex flex-col sm:flex-row gap-3">
        <input
          type="text"
          placeholder="Search by title or company..."
          className="input-field flex-1"
          value={searchInput}
          onChange={(e) => setSearchInput(e.target.value)}
        />
        <select
          className="input-field sm:w-48"
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
        >
          {STATUS_OPTIONS.map(s => (
            <option key={s} value={s}>{s || "All Statuses"}</option>
          ))}
        </select>
      </div>

      <div className="card overflow-hidden">
        {loading ? (
          <div className="p-8 text-center text-slate-400 animate-pulse">Loading records...</div>
        ) : records.length === 0 ? (
          <div className="p-12 text-center">
            <p className="text-slate-500 font-medium">No records found</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="bg-slate-50 text-xs text-slate-500 uppercase tracking-wide border-b border-slate-100">
                  <th className="px-4 py-3 text-left">Title</th>
                  <th className="px-4 py-3 text-left hidden md:table-cell">Company</th>
                  <th className="px-4 py-3 text-left hidden md:table-cell">Section</th>
                  <th className="px-4 py-3 text-left hidden lg:table-cell">Due Date</th>
                  <th className="px-4 py-3 text-left">Status</th>
                  <th className="px-4 py-3 text-left">Actions</th>
                </tr>
              </thead>
              <tbody>
                {records.map((record) => (
                  <tr
                    key={record.id}
                    onClick={() => navigate(`/records/${record.id}`)}
                    className="border-t border-slate-50 hover:bg-blue-50/30 cursor-pointer transition-colors"
                  >
                    <td className="px-4 py-3">
                      <div className="font-medium text-slate-800 max-w-xs truncate">{record.title}</div>
                      <div className="text-xs text-slate-400">{record.complianceType}</div>
                    </td>
                    <td className="px-4 py-3 text-slate-500 hidden md:table-cell">{record.companyName}</td>
                    <td className="px-4 py-3 text-slate-500 hidden md:table-cell">{record.sectionNumber}</td>
                    <td className="px-4 py-3 hidden lg:table-cell">
                      <span className={record.status === "OVERDUE" ? "text-red-600 font-medium" : "text-slate-500"}>
                        {record.dueDate}
                      </span>
                    </td>
                    <td className="px-4 py-3">
                      <StatusBadge status={record.status} />
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex gap-2" onClick={e => e.stopPropagation()}>
                        <button
                          onClick={() => navigate(`/records/${record.id}/edit`)}
                          className="text-xs text-primary-500 hover:underline"
                        >
                          Edit
                        </button>
                        {user?.role === "ADMIN" && (
                          <button
                            onClick={(e) => handleDelete(e, record.id)}
                            className="text-xs text-red-500 hover:underline"
                          >
                            Delete
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {totalPages > 1 && (
          <div className="px-4 py-3 border-t border-slate-100 flex items-center justify-between text-sm">
            <span className="text-slate-500">Page {page + 1} of {totalPages}</span>
            <div className="flex gap-2">
              <button
                onClick={() => setPage(p => Math.max(0, p - 1))}
                disabled={page === 0}
                className="btn-secondary text-xs px-3 py-1.5"
              >
                Prev
              </button>
              <button
                onClick={() => setPage(p => Math.min(totalPages - 1, p + 1))}
                disabled={page >= totalPages - 1}
                className="btn-secondary text-xs px-3 py-1.5"
              >
                Next
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}