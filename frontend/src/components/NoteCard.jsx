import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Clock, Trash2, Bookmark } from 'lucide-react'
import toast from 'react-hot-toast'
import { deleteNote as apiDeleteNote } from '../api'
import useNoteStore from '../store/useNoteStore'
import ConfirmModal from './ConfirmModal'

const CATEGORY_COLORS = ['#1A8917', '#1976D2', '#F57C00', '#7B1FA2', '#C62828', '#00838F']

export default function NoteCard({ note, index = 0, categories = [] }) {
  const navigate = useNavigate()
  const { removeNote } = useNoteStore()
  const [showConfirm, setShowConfirm] = useState(false)

  const category = categories.find((c) => c.id === note.category_id)
  const catColor = category
    ? category.color
    : CATEGORY_COLORS[index % CATEGORY_COLORS.length]

  const date = new Date(note.updated_at || note.created_at).toLocaleDateString(
    'en-US',
    { month: 'short', day: 'numeric', year: 'numeric' }
  )

  const handleDelete = async (e) => {
    e.stopPropagation()
    setShowConfirm(true)
  }

  const confirmDelete = async (e) => {
    e?.stopPropagation()
    try {
      await apiDeleteNote(note.id)
      removeNote(note.id)
      toast.success('Note deleted')
    } catch {
      toast.error('Failed to delete note')
    } finally {
      setShowConfirm(false)
    }
  }

  return (
    <>
    <article
      className="group py-8 border-b border-[var(--color-border)] cursor-pointer animate-fade-in-up"
      style={{ animationDelay: `${index * 40}ms` }}
      onClick={() => navigate(`/note/${note.id}`)}
      id={`note-card-${note.id}`}
    >
      <div className="flex gap-6 items-start">
        <div className="flex-1 min-w-0">
          {/* Category badge */}
          {category && (
            <div className="flex items-center gap-2 mb-2">
              <span
                className="w-5 h-5 rounded-sm flex items-center justify-center text-[10px]"
                style={{ background: `${catColor}20`, color: catColor }}
              >
                {category.icon}
              </span>
              <span className="text-[13px] font-sans font-medium text-[var(--color-primary)]">
                {category.name}
              </span>
            </div>
          )}

          {/* Title & Summary */}
          <h2 className="text-[20px] font-bold font-sans tracking-tight text-[var(--color-primary)] leading-snug line-clamp-2 md:text-[22px] group-hover:text-[var(--color-brand)] transition-colors">
            {note.title || 'Untitled Note'}
          </h2>

          <p className="hidden md:block mt-2 text-[15px] font-serif text-[var(--color-secondary)] leading-relaxed line-clamp-2">
            {note.summary || note.raw_content?.slice(0, 150) || 'No summary available.'}
          </p>

          {/* Bottom meta row */}
          <div className="flex items-center justify-between mt-6">
            <div className="flex items-center gap-3 flex-wrap text-[13px]">
              {/* Tags */}
              <div className="hidden sm:flex items-center gap-2">
                {note.tags?.slice(0, 2).map((tag) => (
                  <span
                    key={tag}
                    className="px-2.5 py-1 rounded-full bg-[var(--color-search-bg)] text-[var(--color-secondary)] font-sans"
                  >
                    {tag}
                  </span>
                ))}
              </div>

              <span className="text-[var(--color-secondary)]">{date}</span>
              <span className="text-[var(--color-secondary)] hidden sm:inline">·</span>
              
              <div className="flex items-center gap-1 text-[var(--color-secondary)]">
                <Clock size={13} />
                <span>{note.read_time || 1} min read</span>
              </div>
            </div>

            {/* Hover actions */}
            <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
              <button
                onClick={handleDelete}
                className="p-2 rounded-full hover:bg-red-50 text-[var(--color-secondary)] hover:text-red-500 transition-colors cursor-pointer"
                title="Delete"
              >
                <Trash2 size={18} />
              </button>
              <button
                onClick={(e) => e.stopPropagation()}
                className="p-2 rounded-full hover:bg-[var(--color-search-bg)] text-[var(--color-secondary)] transition-colors cursor-pointer"
                title="Bookmark"
              >
                <Bookmark size={18} />
              </button>
            </div>
          </div>
        </div>
      </div>
    </article>
      <ConfirmModal
        isOpen={showConfirm}
        onClose={() => setShowConfirm(false)}
        onConfirm={confirmDelete}
        title="Delete Note"
        message="Are you sure you want to delete this note? This action cannot be undone."
      />
    </>
  )
}
