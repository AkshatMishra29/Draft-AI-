import { useState, useRef, useEffect } from 'react'
import { Download, FileText, FileDown, Hash } from 'lucide-react'
import toast from 'react-hot-toast'
import { exportNote } from '../api'

export default function ExportDropdown({ noteId, noteTitle = 'note' }) {
  const [open, setOpen] = useState(false)
  const ref = useRef(null)

  useEffect(() => {
    const handleClick = (e) => {
      if (ref.current && !ref.current.contains(e.target)) setOpen(false)
    }
    document.addEventListener('mousedown', handleClick)
    return () => document.removeEventListener('mousedown', handleClick)
  }, [])

  const handleExport = async (format, ext, mime) => {
    setOpen(false)
    if (!noteId) {
      toast.error('Save your note first to export')
      return
    }
    try {
      const blob = await exportNote(noteId, format)
      const url = URL.createObjectURL(new Blob([blob], { type: mime }))
      const a = document.createElement('a')
      a.href = url
      a.download = `${noteTitle}.${ext}`
      a.click()
      URL.revokeObjectURL(url)
      toast.success(`Exported as ${ext.toUpperCase()}`)
    } catch {
      toast.error(`Export failed`)
    }
  }

  return (
    <div className="relative" ref={ref}>
      <button
        onClick={() => setOpen(!open)}
        className="flex items-center gap-1.5 px-3 py-1.5 rounded-full border border-[var(--color-border)] text-sm font-sans text-[var(--color-secondary)] hover:bg-[var(--color-search-bg)] transition-colors cursor-pointer"
        id="export-dropdown-btn"
      >
        <Download size={15} />
        <span className="hidden sm:inline">Export</span>
      </button>

      {open && (
        <div className="absolute right-0 top-full mt-2 w-52 bg-white rounded-xl shadow-lg border border-[var(--color-border)] py-1.5 z-50 animate-fade-in-up">
          <button
            onClick={() =>
              handleExport('pdf', 'pdf', 'application/pdf')
            }
            className="w-full flex items-center gap-3 px-4 py-2.5 text-sm font-sans text-[var(--color-primary)] hover:bg-[var(--color-search-bg)] transition-colors cursor-pointer"
          >
            <FileText size={16} className="text-red-500" />
            Export as PDF
          </button>
          <button
            onClick={() =>
              handleExport(
                'docx',
                'docx',
                'application/vnd.openxmlformats-officedocument.wordprocessingml.document'
              )
            }
            className="w-full flex items-center gap-3 px-4 py-2.5 text-sm font-sans text-[var(--color-primary)] hover:bg-[var(--color-search-bg)] transition-colors cursor-pointer"
          >
            <FileDown size={16} className="text-blue-500" />
            Export as Word
          </button>
          <button
            onClick={() =>
              handleExport('md', 'md', 'text/markdown')
            }
            className="w-full flex items-center gap-3 px-4 py-2.5 text-sm font-sans text-[var(--color-primary)] hover:bg-[var(--color-search-bg)] transition-colors cursor-pointer"
          >
            <Hash size={16} className="text-[var(--color-secondary)]" />
            Export as Markdown
          </button>
        </div>
      )}
    </div>
  )
}
