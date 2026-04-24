import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { BookOpen, Clock } from 'lucide-react'
import toast from 'react-hot-toast'
import Navbar from '../components/Navbar'
import NoteCard from '../components/NoteCard'
import CategoryPills from '../components/CategoryPills'
import CategoryModal from '../components/CategoryModal'
import useNoteStore from '../store/useNoteStore'
import { fetchNotes, fetchCategories } from '../api'

const CATEGORY_COLORS = ['#1A8917', '#1976D2', '#F57C00', '#7B1FA2', '#C62828', '#00838F']

function SkeletonCard({ i }) {
  return (
    <div className="py-6 border-b border-[var(--color-border)] animate-fade-in" style={{ animationDelay: `${i * 80}ms` }}>
      <div className="skeleton h-3 w-20 mb-3" />
      <div className="skeleton h-6 w-3/4 mb-2" />
      <div className="skeleton h-4 w-full mb-2" />
      <div className="skeleton h-4 w-2/3 mb-3" />
      <div className="flex gap-2">
        <div className="skeleton h-5 w-14 rounded-full" />
        <div className="skeleton h-5 w-14 rounded-full" />
        <div className="skeleton h-5 w-20" />
      </div>
    </div>
  )
}

export default function Library() {
  const navigate = useNavigate()
  const {
    notes, categories, activeCategory, searchQuery,
    setNotes, setCategories, setSearchQuery
  } = useNoteStore()

  const [loading, setLoading] = useState(true)
  const [showCategoryModal, setShowCategoryModal] = useState(false)

  // Fetch data on mount and when activeCategory changes
  useEffect(() => {
    let cancelled = false
    const load = async () => {
      setLoading(true)
      try {
        const [notesData, catsData] = await Promise.all([
          fetchNotes('default_user', activeCategory || undefined),
          fetchCategories(),
        ])
        if (!cancelled) {
          setNotes(notesData)
          setCategories(catsData)
        }
      } catch {
        toast.error('Failed to load notes')
      } finally {
        if (!cancelled) setLoading(false)
      }
    }
    // Only fetch if no active search
    if (!searchQuery.trim()) {
      load()
    } else {
      setTimeout(() => setLoading(false), 0)
    }
    return () => { cancelled = true }
  }, [activeCategory, searchQuery, setCategories, setNotes])

  // Reset search when navigating back
  useEffect(() => {
    return () => setSearchQuery('')
  }, [setSearchQuery])

  const filteredNotes = notes

  const recentNotes = [...notes]
    .sort((a, b) => new Date(b.updated_at) - new Date(a.updated_at))
    .slice(0, 3)

  return (
    <div className="min-h-screen bg-white">
      <Navbar />

      <div className="max-w-[1192px] mx-auto px-6">
        <div className="flex justify-center xl:justify-between gap-12">
          {/* Main Feed */}
          <div className="flex-1 min-w-0 max-w-[680px]">
            <CategoryPills onAddClick={() => setShowCategoryModal(true)} />

            {loading ? (
              <div className="mt-8">
                {[0, 1, 2].map((i) => (
                  <SkeletonCard key={i} i={i} />
                ))}
              </div>
            ) : filteredNotes.length === 0 ? (
              /* Empty State */
              <div className="flex flex-col items-center justify-center py-32 text-center animate-fade-in">
                <div className="w-20 h-20 rounded-full bg-[var(--color-search-bg)] flex items-center justify-center mb-6">
                  <BookOpen size={32} className="text-[var(--color-secondary)]" />
                </div>
                <h3 className="text-[22px] font-bold font-sans tracking-tight text-[var(--color-primary)] mb-3">
                  Start your first note
                </h3>
                <p className="text-base text-[var(--color-secondary)] font-serif mb-8 max-w-[280px]">
                  Paste your raw text and let AI format, summarize, and tag it for you.
                </p>
                <button
                  onClick={() => navigate('/editor/split')}
                  className="inline-flex items-center justify-center px-6 py-3 rounded-full bg-[var(--color-brand)] text-white text-sm font-medium hover:bg-[var(--color-brand-hover)] transition-colors cursor-pointer"
                  id="empty-state-btn"
                >
                  Write your first note
                </button>
              </div>
            ) : (
              <div>
                {filteredNotes.map((note, i) => (
                  <NoteCard
                    key={note.id}
                    note={note}
                    index={i}
                    categories={categories}
                  />
                ))}
              </div>
            )}
          </div>

          {/* Sidebar - desktop only */}
          <aside className="hidden lg:block w-72 shrink-0 pt-6">
            <div className="sticky top-20">
              {/* Categories list */}
              <div className="mb-8">
                <h4 className="text-xs font-sans font-semibold uppercase tracking-widest text-[var(--color-secondary)] mb-3">
                  Your Categories
                </h4>
                {categories.length === 0 ? (
                  <p className="text-sm text-[var(--color-secondary)]">No categories yet</p>
                ) : (
                  <div className="space-y-2">
                    {categories.map((cat, i) => (
                      <div
                        key={cat.id}
                        className="flex items-center justify-between py-1.5 cursor-pointer group"
                        onClick={() => useNoteStore.getState().setActiveCategory(cat.id)}
                      >
                        <div className="flex items-center gap-2">
                          <span
                            className="w-2.5 h-2.5 rounded-full inline-block"
                            style={{ background: cat.color || CATEGORY_COLORS[i % 6] }}
                          />
                          <span className="text-sm font-sans text-[var(--color-primary)] group-hover:text-[var(--color-brand)] transition-colors">
                            {cat.icon} {cat.name}
                          </span>
                        </div>
                        <span className="text-xs font-sans text-[var(--color-secondary)] bg-[var(--color-search-bg)] px-2 py-0.5 rounded-full">
                          {cat.note_count || 0}
                        </span>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {/* Recently Edited */}
              {recentNotes.length > 0 && (
                <div>
                  <h4 className="text-xs font-sans font-semibold uppercase tracking-widest text-[var(--color-secondary)] mb-3">
                    Recently Edited
                  </h4>
                  <div className="space-y-3">
                    {recentNotes.map((note) => (
                      <div
                        key={note.id}
                        className="cursor-pointer group"
                        onClick={() => navigate(`/note/${note.id}`)}
                      >
                        <p className="text-sm font-serif text-[var(--color-primary)] line-clamp-2 group-hover:text-[var(--color-brand)] transition-colors">
                          {note.title || 'Untitled'}
                        </p>
                        <div className="flex items-center gap-1 mt-0.5 text-xs text-[var(--color-secondary)]">
                          <Clock size={11} />
                          <span>{note.read_time || 1} min read</span>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </aside>
        </div>
      </div>

      {showCategoryModal && (
        <CategoryModal onClose={() => setShowCategoryModal(false)} />
      )}
    </div>
  )
}
