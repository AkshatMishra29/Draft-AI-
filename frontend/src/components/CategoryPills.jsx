import { Plus } from 'lucide-react'
import useNoteStore from '../store/useNoteStore'

const CATEGORY_COLORS = ['#1A8917', '#1976D2', '#F57C00', '#7B1FA2', '#C62828', '#00838F']

export default function CategoryPills({ onAddClick }) {
  const { categories, activeCategory, setActiveCategory } = useNoteStore()

  return (
    <div className="flex items-center gap-6 overflow-x-auto scrollbar-hide border-b border-[var(--color-border)] mb-8">
      {/* All Notes pill */}
      <button
        onClick={() => setActiveCategory(null)}
        className={`shrink-0 py-3 text-sm font-sans transition-colors cursor-pointer border-b-[2px] -mb-[1px] ${
          activeCategory === null
            ? 'border-[var(--color-primary)] text-[var(--color-primary)] font-medium'
            : 'border-transparent text-[var(--color-secondary)] hover:text-[var(--color-primary)]'
        }`}
        id="pill-all-notes"
      >
        All Notes
      </button>

      {/* Category pills */}
      {categories.map((cat, i) => {
        const color = cat.color || CATEGORY_COLORS[i % CATEGORY_COLORS.length]
        const isActive = activeCategory === cat.id
        return (
          <button
            key={cat.id}
            onClick={() => setActiveCategory(cat.id)}
            className={`shrink-0 flex items-center gap-1.5 py-3 text-sm font-sans transition-colors cursor-pointer border-b-[2px] -mb-[1px] ${
              isActive
                ? 'border-[var(--color-primary)] text-[var(--color-primary)] font-medium'
                : 'border-transparent text-[var(--color-secondary)] hover:text-[var(--color-primary)]'
            }`}
            id={`pill-${cat.id}`}
          >
            <span
              className="w-2 h-2 rounded-full inline-block shrink-0"
              style={{ background: color }}
            />
            <span>{cat.icon} {cat.name}</span>
            <span className="text-xs opacity-60">({cat.note_count || 0})</span>
          </button>
        )
      })}

      {/* Add pill */}
      <button
        onClick={onAddClick}
        className="shrink-0 flex items-center gap-1 py-3 text-sm font-sans text-[var(--color-secondary)] hover:text-[var(--color-primary)] transition-colors cursor-pointer border-b-[2px] border-transparent -mb-[1px]"
        id="pill-add-category"
      >
        <Plus size={16} />
      </button>
    </div>
  )
}
