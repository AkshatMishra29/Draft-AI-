import { useState, useEffect, useCallback } from 'react'
import { useParams, useNavigate, Link } from 'react-router-dom'
import { ArrowLeft, Clock, Calendar, Edit3, FileText } from 'lucide-react'
import toast from 'react-hot-toast'
import MarkdownRenderer from '../components/MarkdownRenderer'
import ExportDropdown from '../components/ExportDropdown'
import { fetchNote } from '../api'

const CATEGORY_COLORS = ['#1A8917', '#1976D2', '#F57C00', '#7B1FA2', '#C62828', '#00838F']

function SkeletonArticle() {
  return (
    <div className="max-w-[680px] mx-auto px-6 py-12 animate-fade-in">
      <div className="skeleton h-3 w-24 mb-6" />
      <div className="skeleton h-10 w-4/5 mb-3" />
      <div className="skeleton h-10 w-3/5 mb-6" />
      <div className="skeleton h-5 w-full mb-2" />
      <div className="skeleton h-5 w-3/4 mb-8" />
      <div className="flex gap-3 mb-8">
        <div className="skeleton h-4 w-20" />
        <div className="skeleton h-4 w-24" />
        <div className="skeleton h-4 w-16" />
      </div>
      <div className="border-t border-[var(--color-border)] pt-8 space-y-4">
        {Array.from({ length: 12 }).map((_, i) => (
          <div key={i} className="skeleton h-4" style={{ width: `${60 + (i * 7) % 40}%` }} />
        ))}
      </div>
    </div>
  )
}

export default function NoteView() {
  const { id } = useParams()
  const navigate = useNavigate()
  const [note, setNote] = useState(null)
  const [loading, setLoading] = useState(true)
  const [notFound, setNotFound] = useState(false)
  const [progress, setProgress] = useState(0)

  // Fetch note
  useEffect(() => {
    if (!id) return
    let cancelled = false
    const load = async () => {
      try {
        const data = await fetchNote(id)
        if (!cancelled) setNote(data)
      } catch {
        if (!cancelled) setNotFound(true)
        toast.error('Note not found')
      } finally {
        if (!cancelled) setLoading(false)
      }
    }
    load()
    return () => { cancelled = true }
  }, [id])

  // Reading progress
  const handleScroll = useCallback(() => {
    const scrollTop = window.scrollY
    const docHeight = document.documentElement.scrollHeight - window.innerHeight
    if (docHeight > 0) {
      setProgress(Math.min(100, (scrollTop / docHeight) * 100))
    }
  }, [])

  useEffect(() => {
    window.addEventListener('scroll', handleScroll, { passive: true })
    return () => window.removeEventListener('scroll', handleScroll)
  }, [handleScroll])

  if (loading) return <SkeletonArticle />

  if (notFound || !note) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center text-center px-6 animate-fade-in">
        <div className="w-20 h-20 rounded-full bg-[var(--color-search-bg)] flex items-center justify-center mb-5">
          <FileText size={30} className="text-[var(--color-secondary)]" />
        </div>
        <h2 className="text-xl font-semibold font-serif text-[var(--color-primary)] mb-2">
          Note not found
        </h2>
        <p className="text-sm text-[var(--color-secondary)] mb-5">
          This note may have been deleted or the link is invalid.
        </p>
        <Link
          to="/"
          className="px-5 py-2.5 rounded-full bg-[var(--color-brand)] text-white text-sm font-medium hover:bg-[var(--color-brand-hover)] transition-colors"
        >
          Back to Library
        </Link>
      </div>
    )
  }

  const date = new Date(note.created_at).toLocaleDateString('en-US', {
    month: 'long',
    day: 'numeric',
    year: 'numeric',
  })

  return (
    <div className="min-h-screen bg-white">
      {/* Reading progress bar */}
      <div className="fixed top-0 left-0 right-0 h-[3px] z-[60] bg-transparent">
        <div
          className="h-full bg-[var(--color-brand)] transition-[width] duration-150 ease-out"
          style={{ width: `${progress}%` }}
        />
      </div>

      {/* Navbar */}
      <header className="sticky top-0 z-50 bg-white/95 backdrop-blur-sm border-b border-[var(--color-border)]">
        <div className="max-w-[1192px] mx-auto h-14 flex items-center justify-between px-6">
          <Link
            to="/"
            className="flex items-center gap-2 text-[var(--color-secondary)] hover:text-[var(--color-primary)] transition-colors"
          >
            <ArrowLeft size={18} />
            <span className="text-lg font-bold font-serif text-[var(--color-primary)]">
              NoteWise
            </span>
          </Link>
          <div className="flex items-center gap-3">
            <ExportDropdown noteId={note.id} noteTitle={note.title || 'note'} />
            <button
              onClick={() => navigate(`/editor/split/${note.id}`)}
              className="flex items-center gap-1.5 px-4 py-1.5 rounded-full bg-[var(--color-brand)] text-white text-sm font-medium hover:bg-[var(--color-brand-hover)] transition-colors cursor-pointer"
              id="note-edit-btn"
            >
              <Edit3 size={15} />
              <span>Edit</span>
            </button>
          </div>
        </div>
      </header>

      {/* Article */}
      <article className="max-w-[680px] mx-auto px-6 py-12 animate-fade-in-up">
        {/* Category */}
        {note.category_id && (
          <div className="flex items-center gap-1.5 mb-4">
            <span className="w-2.5 h-2.5 rounded-full inline-block bg-[var(--color-brand)]" />
            <span className="text-sm font-sans text-[var(--color-secondary)]">
              {note.category_id}
            </span>
          </div>
        )}

        {/* Title */}
        <h1 className="text-[42px] font-bold font-serif leading-tight text-[var(--color-primary)] mb-4">
          {note.title}
        </h1>

        {/* Summary */}
        {note.summary && (
          <p className="text-2xl font-serif italic text-[var(--color-secondary)] leading-relaxed mb-6">
            {note.summary}
          </p>
        )}

        {/* Meta row */}
        <div className="flex items-center gap-4 text-sm font-sans text-[var(--color-secondary)] mb-4 flex-wrap">
          <div className="flex items-center gap-1.5">
            <Clock size={14} />
            <span>{note.read_time || 1} min read</span>
          </div>
          <div className="flex items-center gap-1.5">
            <Calendar size={14} />
            <span>{date}</span>
          </div>
          {note.word_count > 0 && (
            <span>{note.word_count.toLocaleString()} words</span>
          )}
        </div>

        {/* Divider */}
        <hr className="border-t border-[var(--color-border)] mb-4" />

        {/* Tags */}
        {note.tags?.length > 0 && (
          <div className="flex items-center gap-2 flex-wrap mb-8">
            {note.tags.map((tag) => (
              <span
                key={tag}
                className="px-3 py-1 rounded-full bg-[var(--color-search-bg)] text-sm font-sans text-[var(--color-secondary)]"
              >
                {tag}
              </span>
            ))}
          </div>
        )}

        {/* Markdown body */}
        <MarkdownRenderer
          content={note.formatted_content || note.raw_content}
        />
      </article>

      {/* Floating export button */}
      <div className="fixed bottom-8 right-8 z-50">
        <ExportDropdown noteId={note.id} noteTitle={note.title || 'note'} />
      </div>
    </div>
  )
}
