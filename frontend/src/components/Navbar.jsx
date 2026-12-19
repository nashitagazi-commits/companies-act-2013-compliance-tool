import { Link, NavLink, useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'

export default function Navbar() {
  const { user, logout } = useAuth()
  const navigate = useNavigate()

  const handleLogout = () => {
    logout()
    navigate('/login')
  }

  const navLinkClass = ({ isActive }) =>
    `px-3 py-2 rounded-md text-sm font-medium transition-colors ${
      isActive
        ? 'bg-blue-700 text-white'
        : 'text-blue-100 hover:bg-blue-600 hover:text-white'
    }`

  return (
    <nav className="bg-blue-800 text-white shadow-md">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">

          {/* Logo / Brand */}
          <Link to="/dashboard" className="flex items-center gap-2">
            <span className="text-xl font-bold tracking-tight">
              Companies Act 2013
            </span>
            <span className="hidden sm:inline text-blue-300 text-sm font-normal">
              Compliance Tool
            </span>
          </Link>

          {/* Navigation Links */}
          <div className="hidden md:flex items-center gap-1">
            <NavLink to="/dashboard" className={navLinkClass}>Dashboard</NavLink>
            <NavLink to="/records" className={navLinkClass}>Records</NavLink>
            <NavLink to="/analytics" className={navLinkClass}>Analytics</NavLink>
          </div>

          {/* User Info + Logout */}
          <div className="flex items-center gap-3">
            <span className="hidden sm:block text-blue-200 text-sm">
              {user?.name || user?.email || 'User'}
            </span>
            <button
              onClick={handleLogout}
              className="bg-blue-600 hover:bg-blue-500 text-white text-sm px-3 py-1.5 rounded-md transition-colors"
            >
              Logout
            </button>
          </div>

        </div>

        {/* Mobile nav links */}
        <div className="md:hidden flex gap-1 pb-2">
          <NavLink to="/dashboard" className={navLinkClass}>Dashboard</NavLink>
          <NavLink to="/records" className={navLinkClass}>Records</NavLink>
          <NavLink to="/analytics" className={navLinkClass}>Analytics</NavLink>
        </div>
      </div>
    </nav>
  )
}