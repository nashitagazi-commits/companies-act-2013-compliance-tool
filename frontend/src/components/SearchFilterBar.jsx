import { useState, useEffect, useCallback } from 'react'

export default function SearchFilterBar({ onSearch, onFilter, onDateRange }) {
  const [query, setQuery] = useState('')
  const [status, setStatus] = useState('')
  const [fromDate, setFromDate] = useState('')
  const [toDate, setToDate] = useState('')

  // Debounce search — waits 400ms after user stops typing before calling API
  useEffect(() => {
    const timer = setTimeout(() => {
      if (onSearch) onSearch(query)
    }, 400)
    return () => clearTimeout(timer)
  }, [query])

  const handleStatusChange = (e) => {
    const val = e.target.value
    setStatus(val)
    if (onFilter) onFilter(val)
  }

  const handleDateFilter = () => {
    if (onDateRange) onDateRange(fromDate, toDate)
  }

  const handleReset = () => {
    setQuery('')
    setStatus('')
    setFromDate('')
    setToDate('')
    if (onSearch) onSearch('')
    if (onFilter) onFilter('')
    if (onDateRange) onDateRange('', '')
  }

  return (
    <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-4 mb-4">
      <div className="flex flex-wrap gap-3 items-end">

        {/* Search box */}
        <div className="flex-1 min-w-[200px]">
          <label className="block text-xs font-medium text-gray-600 mb-1">
            Search
          </label>
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search by title, section..."
            className="w-full border border-gray-300 rounded-md px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
        </div>

        {/* Status filter dropdown */}
        <div className="min-w-[160px]">
          <label className="block text-xs font-medium text-gray-600 mb-1">
            Status
          </label>
          <select
            value={status}
            onChange={handleStatusChange}
            className="w-full border border-gray-300 rounded-md px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 bg-white"
          >
            <option value="">All Statuses</option>
            <option value="COMPLIANT">Compliant</option>
            <option value="NON_COMPLIANT">Non-Compliant</option>
            <option value="PENDING_REVIEW">Pending Review</option>
            <option value="IN_PROGRESS">In Progress</option>
          </select>
        </div>

        {/* Date range */}
        <div className="min-w-[140px]">
          <label className="block text-xs font-medium text-gray-600 mb-1">
            From Date
          </label>
          <input
            type="date"
            value={fromDate}
            onChange={(e) => setFromDate(e.target.value)}
            className="w-full border border-gray-300 rounded-md px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
        </div>

        <div className="min-w-[140px]">
          <label className="block text-xs font-medium text-gray-600 mb-1">
            To Date
          </label>
          <input
            type="date"
            value={toDate}
            onChange={(e) => setToDate(e.target.value)}
            className="w-full border border-gray-300 rounded-md px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
        </div>

        {/* Apply date button */}
        <button
          onClick={handleDateFilter}
          className="px-4 py-2 bg-blue-700 text-white text-sm rounded-md hover:bg-blue-600 transition-colors h-[38px]"
        >
          Apply
        </button>

        {/* Reset all */}
        <button
          onClick={handleReset}
          className="px-4 py-2 bg-gray-100 text-gray-700 text-sm rounded-md hover:bg-gray-200 transition-colors h-[38px]"
        >
          Reset
        </button>

      </div>
    </div>
  )
}