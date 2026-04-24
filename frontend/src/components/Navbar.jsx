import { Link, useNavigate } from 'react-router-dom'
import { Search, PenSquare, LogOut, User } from 'lucide-react'
import useNoteStore from '../store/useNoteStore'
import { useState, useEffect, useRef } from 'react'
import { searchNotes } from '../api'

export default function Navbar() {
  const navigate = useNavigate()
  const { searchQuery, setSearchQuery, setNotes, user, setUser } = useNoteStore()
  const [localQuery, setLocalQuery] = useState(searchQuery)
  const [showProfileMenu, setShowProfileMenu] = useState(false)
  const debounceRef = useRef(null)
  const profileRef = useRef(null)

  useEffect(() => {
    const handleClick = (e) => {
      if (profileRef.current && !profileRef.current.contains(e.target)) setShowProfileMenu(false)
    }
    document.addEventListener('mousedown', handleClick)
    return () => document.removeEventListener('mousedown', handleClick)
  }, [])

  useEffect(() => {
    if (debounceRef.current) clearTimeout(debounceRef.current)

    if (!localQuery.trim()) {
      setSearchQuery('')
      return
    }

    debounceRef.current = setTimeout(async () => {
      setSearchQuery(localQuery)
      try {
        const results = await searchNotes(localQuery)
        setNotes(results)
      } catch {
        /* search silently fails */
      }
    }, 400)

    return () => clearTimeout(debounceRef.current)
  }, [localQuery, setSearchQuery, setNotes])

  return (
    <header className="sticky top-0 z-50 bg-white border-b border-[var(--color-border)]">
      <div className="max-w-[1192px] mx-auto h-14 flex items-center justify-between px-6 gap-4">
        {/* Left: Logo */}
        <Link
          to="/"
          className="flex items-center gap-1 shrink-0"
          id="navbar-logo"
        >
          <span className="text-[26px] font-bold font-serif text-[var(--color-primary)] tracking-tight">
            NoteWise
          </span>
        </Link>

        {/* Center: Search */}
        <div className="flex-1 max-w-md">
          <div className="flex items-center w-full h-10 px-4 rounded-full bg-[var(--color-search-bg)] border border-transparent focus-within:border-[var(--color-border)] focus-within:bg-white transition-colors">
            <Search size={18} className="text-[var(--color-secondary)] shrink-0" />
            <input
              id="navbar-search"
              type="text"
              placeholder="Search notes..."
              value={localQuery}
              onChange={(e) => setLocalQuery(e.target.value)}
              className="flex-1 ml-3 h-full bg-transparent text-sm font-sans text-[var(--color-primary)] placeholder:text-[var(--color-secondary)] outline-none border-none"
            />
          </div>
        </div>

        {/* Right: Actions */}
        <div className="flex items-center gap-3 shrink-0">
          <button
            onClick={() => navigate('/editor/split')}
            className="hidden sm:flex items-center gap-1.5 text-sm text-[var(--color-secondary)] hover:text-[var(--color-primary)] transition-colors cursor-pointer"
            id="navbar-write-btn"
          >
            <PenSquare size={18} />
            <span>Write</span>
          </button>

          <button
            onClick={() => navigate('/editor/split')}
            className="h-9 px-4 rounded-full bg-[var(--color-brand)] text-white text-sm font-medium hover:bg-[var(--color-brand-hover)] transition-colors cursor-pointer"
            id="navbar-new-note-btn"
          >
            New Note
          </button>

          {user ? (
            <div className="relative" ref={profileRef}>
              <button
                onClick={() => setShowProfileMenu(!showProfileMenu)}
                className="w-9 h-9 rounded-full bg-[var(--color-primary)] flex items-center justify-center text-white text-sm font-semibold hover:bg-[var(--color-brand)] transition-colors cursor-pointer outline-none focus:ring-2 focus:ring-[var(--color-brand)] focus:ring-offset-2"
              >
                {user.username.charAt(0).toUpperCase()}
              </button>
              {showProfileMenu && (
                <div className="absolute right-0 top-full mt-2 w-48 bg-white rounded-xl shadow-lg border border-[var(--color-border)] py-1.5 z-50 animate-fade-in-up">
                  <div className="px-4 py-2 border-b border-[var(--color-border)] mb-1">
                    <p className="text-sm font-bold text-[var(--color-primary)] truncate">{user.username}</p>
                    <p className="text-[11px] text-[var(--color-secondary)] uppercase tracking-wider font-semibold mt-0.5">Logged in</p>
                  </div>
                  <button
                    onClick={() => {
                      setUser(null)
                      setShowProfileMenu(false)
                    }}
                    className="w-full flex items-center gap-2.5 px-4 py-2 text-[14px] font-medium text-red-500 hover:bg-red-50 transition-colors cursor-pointer text-left"
                  >
                    <LogOut size={16} />
                    Logout
                  </button>
                </div>
              )}
            </div>
          ) : (
            <Link
              to="/login"
              className="w-9 h-9 rounded-full bg-[var(--color-search-bg)] flex items-center justify-center text-[var(--color-secondary)] hover:text-[var(--color-primary)] hover:border-[var(--color-primary)] transition-colors cursor-pointer border border-[var(--color-border)]"
              title="Sign in"
            >
              <User size={17} />
            </Link>
          )}
        </div>
      </div>
    </header>
  )
}
