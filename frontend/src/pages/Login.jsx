import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { Mail, Lock, Eye, EyeOff } from 'lucide-react'
import useNoteStore from '../store/useNoteStore'

export default function Login() {
  const [showPassword, setShowPassword] = useState(false)
  const [username, setUsername] = useState('')
  const navigate = useNavigate()
  const setUser = useNoteStore((state) => state.setUser)

  const handleLogin = (e) => {
    e.preventDefault()
    setUser({ username: username || 'User' })
    navigate('/')
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-[#f7f8f9] px-4 font-sans relative overflow-hidden">
      {/* Decorative background blobs */}
      <div className="absolute top-[-10%] left-[-10%] w-96 h-96 bg-[var(--color-brand)] opacity-[0.08] rounded-full blur-[100px]" />
      <div className="absolute bottom-[-10%] right-[-10%] w-[30rem] h-[30rem] bg-[var(--color-brand)] opacity-[0.06] rounded-full blur-[120px]" />

      <div className="max-w-[420px] w-full bg-white/80 backdrop-blur-md rounded-3xl shadow-[0_8px_40px_rgba(0,0,0,0.06)] border border-white/40 p-10 animate-fade-in-up z-10">
        <div className="text-center mb-10">
          <Link to="/" className="inline-block mb-4">
            <span className="text-4xl font-bold font-serif text-[var(--color-primary)] tracking-tight">
              NoteWise
            </span>
          </Link>
          <p className="text-[15px] text-[var(--color-secondary)]">
            Welcome back! Please enter your details.
          </p>
        </div>

        <form onSubmit={handleLogin} className="space-y-6">
          <div>
            <label className="block text-[13px] font-semibold text-[var(--color-primary)] mb-1.5 ml-1 uppercase tracking-wide">
              Username or Email
            </label>
            <div className="relative group">
              <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none transition-colors group-focus-within:text-[var(--color-brand)] text-[var(--color-secondary)]">
                <Mail size={18} />
              </div>
              <input
                type="text"
                required
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                className="block w-full pl-11 pr-4 py-3 border border-[var(--color-border)] rounded-2xl text-[15px] outline-none focus:border-[var(--color-brand)] focus:ring-4 focus:ring-[var(--color-brand)]/10 transition-all bg-[var(--color-search-bg)] focus:bg-white text-[var(--color-primary)]"
                placeholder="Enter your username"
              />
            </div>
          </div>

          <div>
            <label className="block text-[13px] font-semibold text-[var(--color-primary)] mb-1.5 ml-1 uppercase tracking-wide">
              Password
            </label>
            <div className="relative group">
              <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none transition-colors group-focus-within:text-[var(--color-brand)] text-[var(--color-secondary)]">
                <Lock size={18} />
              </div>
              <input
                type={showPassword ? 'text' : 'password'}
                required
                className="block w-full pl-11 pr-12 py-3 border border-[var(--color-border)] rounded-2xl text-[15px] outline-none focus:border-[var(--color-brand)] focus:ring-4 focus:ring-[var(--color-brand)]/10 transition-all bg-[var(--color-search-bg)] focus:bg-white text-[var(--color-primary)]"
                placeholder="••••••••"
              />
              <button
                type="button"
                className="absolute inset-y-0 right-0 pr-4 flex items-center text-[var(--color-secondary)] hover:text-[var(--color-primary)] transition-colors"
                onClick={() => setShowPassword(!showPassword)}
              >
                {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
              </button>
            </div>
          </div>

          <div className="flex items-center justify-between text-[14px]">
            <label className="flex items-center gap-2.5 cursor-pointer group">
              <div className="relative flex items-center">
                <input type="checkbox" className="peer appearance-none w-4 h-4 border border-gray-300 rounded focus:ring-2 focus:ring-[var(--color-brand)] focus:outline-none checked:bg-[var(--color-brand)] checked:border-transparent transition-colors cursor-pointer" />
                <svg className="absolute w-3 h-3 text-white left-[2px] top-[2px] opacity-0 peer-checked:opacity-100 pointer-events-none transition-opacity" viewBox="0 0 14 10" fill="none">
                  <path d="M1 5L4.5 8.5L13 1" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                </svg>
              </div>
              <span className="text-[var(--color-secondary)] group-hover:text-[var(--color-primary)] transition-colors">Remember me</span>
            </label>
            <a href="#" className="font-semibold text-[var(--color-brand)] hover:text-[var(--color-brand-hover)] transition-colors">
              Forgot password?
            </a>
          </div>

          <button
            type="submit"
            className="w-full py-3.5 px-4 rounded-2xl shadow-[0_4px_14px_rgba(0,0,0,0.1)] text-[15px] font-bold text-white bg-[var(--color-brand)] hover:bg-[var(--color-brand-hover)] hover:-translate-y-0.5 focus:outline-none focus:ring-4 focus:ring-[var(--color-brand)]/30 active:translate-y-0 transition-all"
          >
            Sign in securely
          </button>
        </form>

        <p className="mt-8 text-center text-[15px] text-[var(--color-secondary)]">
          Don't have an account?{' '}
          <a href="#" className="font-bold text-[var(--color-brand)] hover:text-[var(--color-brand-hover)] transition-colors">
            Sign up
          </a>
        </p>
      </div>
    </div>
  )
}
