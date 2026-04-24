import { useState } from 'react'
import { X } from 'lucide-react'
import toast from 'react-hot-toast'
import { createCategory } from '../api'
import useNoteStore from '../store/useNoteStore'

const ICONS = ['📁', '📚', '💡', '⚙️', '🎯', '📝', '🔬', '🎨', '💼', '🌐']
const COLORS = ['#1A8917', '#1976D2', '#F57C00', '#7B1FA2', '#C62828', '#00838F']

export default function CategoryModal({ onClose }) {
  const [name, setName] = useState('')
  const [icon, setIcon] = useState('📁')
  const [color, setColor] = useState(COLORS[0])
  const [loading, setLoading] = useState(false)
  const { addCategory } = useNoteStore()

  const handleCreate = async () => {
    if (!name.trim()) {
      toast.error('Enter a category name')
      return
    }
    setLoading(true)
    try {
      const cat = await createCategory({
        name: name.trim(),
        icon,
        color,
        user_id: 'default_user',
      })
      addCategory(cat)
      toast.success('Category created!')
      onClose()
    } catch {
      toast.error('Failed to create category')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div
      className="fixed inset-0 z-[100] flex items-center justify-center bg-black/40 animate-fade-in"
      onClick={onClose}
    >
      <div
        className="bg-white rounded-xl shadow-xl w-full max-w-md mx-4 p-6 animate-fade-in-up"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between mb-5">
          <h3 className="text-lg font-semibold font-sans text-[var(--color-primary)]">
            New Category
          </h3>
          <button
            onClick={onClose}
            className="p-1 rounded-full hover:bg-[var(--color-search-bg)] transition-colors cursor-pointer"
          >
            <X size={18} className="text-[var(--color-secondary)]" />
          </button>
        </div>

        {/* Name input */}
        <input
          type="text"
          placeholder="Category name..."
          value={name}
          onChange={(e) => setName(e.target.value)}
          onKeyDown={(e) => e.key === 'Enter' && handleCreate()}
          className="w-full h-11 px-4 rounded-lg border border-[var(--color-border)] text-sm font-sans text-[var(--color-primary)] outline-none focus:border-[var(--color-brand)] transition-colors"
          autoFocus
          id="category-name-input"
        />

        {/* Icon picker */}
        <div className="mt-4">
          <label className="text-xs font-sans text-[var(--color-secondary)] uppercase tracking-wider">
            Icon
          </label>
          <div className="flex flex-wrap gap-2 mt-2">
            {ICONS.map((ic) => (
              <button
                key={ic}
                onClick={() => setIcon(ic)}
                className={`w-10 h-10 rounded-lg flex items-center justify-center text-lg transition-all cursor-pointer ${
                  icon === ic
                    ? 'bg-[var(--color-brand)] ring-2 ring-[var(--color-brand)] ring-offset-2 scale-110'
                    : 'bg-[var(--color-search-bg)] hover:bg-[#e8e8e8]'
                }`}
              >
                {ic}
              </button>
            ))}
          </div>
        </div>

        {/* Color picker */}
        <div className="mt-4">
          <label className="text-xs font-sans text-[var(--color-secondary)] uppercase tracking-wider">
            Color
          </label>
          <div className="flex gap-3 mt-2">
            {COLORS.map((c) => (
              <button
                key={c}
                onClick={() => setColor(c)}
                className={`w-8 h-8 rounded-full transition-all cursor-pointer ${
                  color === c
                    ? 'ring-2 ring-offset-2 scale-110'
                    : 'hover:scale-105'
                }`}
                style={{
                  background: c,
                  ringColor: c,
                }}
              />
            ))}
          </div>
        </div>

        {/* Actions */}
        <div className="flex items-center justify-end gap-3 mt-6">
          <button
            onClick={onClose}
            className="px-4 py-2 rounded-full text-sm font-sans text-[var(--color-secondary)] hover:bg-[var(--color-search-bg)] transition-colors cursor-pointer"
          >
            Cancel
          </button>
          <button
            onClick={handleCreate}
            disabled={loading}
            className="px-5 py-2 rounded-full text-sm font-sans font-medium bg-[var(--color-brand)] text-white hover:bg-[var(--color-brand-hover)] transition-colors disabled:opacity-50 cursor-pointer"
            id="category-create-btn"
          >
            {loading ? 'Creating...' : 'Create'}
          </button>
        </div>
      </div>
    </div>
  )
}
