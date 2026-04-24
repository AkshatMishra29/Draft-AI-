import { useState, useEffect, useRef, useCallback } from 'react'
import { useParams, useNavigate, Link } from 'react-router-dom'
import { ArrowLeft, Save, ChevronDown } from 'lucide-react'
import toast from 'react-hot-toast'
import LeftPanel from '../components/SplitEditor/LeftPanel'
import RightPanel from '../components/SplitEditor/RightPanel'
import StatusBar from '../components/SplitEditor/StatusBar'
import ExportDropdown from '../components/ExportDropdown'
import useNoteStore from '../store/useNoteStore'
import useDebounce from '../hooks/useDebounce'
import {
  fetchNote,
  fetchCategories,
  formatContent,
  processNote,
  createNote as apiCreateNote,
  updateNote as apiUpdateNote,
} from '../api'

export default function SplitEditorPage() {
  const { id } = useParams()
  const navigate = useNavigate()
  const { categories, setCategories, addNote, updateNoteInStore } = useNoteStore()

  // Editor state
  const [title, setTitle] = useState('')
  const [rawText, setRawText] = useState('')
  const [formatted, setFormatted] = useState('')
  const [wordCount, setWordCount] = useState(0)
  const [readTime, setReadTime] = useState(0)
  const [imageCount, setImageCount] = useState(0)
  const [categoryId, setCategoryId] = useState('')
  const [savedId, setSavedId] = useState(id || null)
  const [lastSaved, setLastSaved] = useState(null)
  const [isFormatting, setIsFormatting] = useState(false)
  const [isSaving, setIsSaving] = useState(false)
  const [catDropdownOpen, setCatDropdownOpen] = useState(false)
  const [pageLoading, setPageLoading] = useState(!!id)

  const debouncedRaw = useDebounce(rawText, 1500)
  const skipDebounceRef = useRef(false)
  const catDropdownRef = useRef(null)

  // Close category dropdown on outside click
  useEffect(() => {
    const handler = (e) => {
      if (catDropdownRef.current && !catDropdownRef.current.contains(e.target))
        setCatDropdownOpen(false)
    }
    document.addEventListener('mousedown', handler)
    return () => document.removeEventListener('mousedown', handler)
  }, [])

  // Load categories
  useEffect(() => {
    fetchCategories()
      .then(setCategories)
      .catch(() => {})
  }, [])

  // Load existing note
  useEffect(() => {
    if (!id) return
    let cancelled = false
    const load = async () => {
      try {
        const note = await fetchNote(id)
        if (cancelled) return
        setTitle(note.title || '')
        setRawText(note.raw_content || '')
        setFormatted(note.formatted_content || '')
        setCategoryId(note.category_id || '')
        setWordCount(note.word_count || 0)
        setReadTime(note.read_time || 0)
        setSavedId(note.id)
        // Skip debounce formatting for loaded content
        skipDebounceRef.current = true
      } catch {
        toast.error('Failed to load note')
        navigate('/')
      } finally {
        if (!cancelled) setPageLoading(false)
      }
    }
    load()
    return () => { cancelled = true }
  }, [id])

  // Format on debounced change
  useEffect(() => {
    if (!debouncedRaw.trim() || skipDebounceRef.current) {
      skipDebounceRef.current = false
      return
    }
    doFormat(debouncedRaw)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [debouncedRaw])

  const doFormat = useCallback(async (text) => {
    if (!text.trim()) return
    setIsFormatting(true)
    try {
      const res = await formatContent(text)
      setFormatted(res.formatted_content || '')
      setWordCount(res.word_count || text.split(/\s+/).filter(Boolean).length)
      setReadTime(res.read_time || Math.max(1, Math.round(text.split(/\s+/).length / 200)))
      setImageCount(res.image_count || 0)
    } catch {
      // If formatting API fails, compute basic stats locally
      const wc = text.split(/\s+/).filter(Boolean).length
      setWordCount(wc)
      setReadTime(Math.max(1, Math.round(wc / 200)))
      toast.error('Formatting failed — you can still save your note')
    } finally {
      setIsFormatting(false)
    }
  }, [])

  // Paste handler — format immediately
  const handlePaste = (e) => {
    const pasted = e.clipboardData.getData('text')
    if (!pasted.trim()) return
    // The state update happens through onChange, so we format the combined text
    setTimeout(() => {
      const el = e.target
      skipDebounceRef.current = true
      doFormat(el.value)
    }, 50)
  }

  // Save handler — saves immediately with whatever content we have,
  // then runs AI processing in the background to enrich the note.
  const handleSave = async () => {
    if (!title.trim()) {
      toast.error('Enter a title')
      return
    }
    if (!rawText.trim()) {
      toast.error('Enter some content')
      return
    }
    setIsSaving(true)
    try {
      // Step 1: Save immediately with current content (no AI dependency)
      const noteData = {
        title: title.trim(),
        raw_content: rawText,
        formatted_content: formatted || rawText,
        summary: '',
        tags: [],
        category_id: categoryId || null,
        user_id: 'default_user',
      }

      let saved
      if (savedId) {
        saved = await apiUpdateNote(savedId, noteData)
        updateNoteInStore(saved)
        toast.success('Note updated!')
      } else {
        saved = await apiCreateNote(noteData)
        setSavedId(saved.id)
        addNote(saved)
        toast.success('Note saved!')
        // Update URL without full reload
        window.history.replaceState(null, '', `/editor/split/${saved.id}`)
      }

      setLastSaved(
        new Date().toLocaleTimeString('en-US', {
          hour: '2-digit',
          minute: '2-digit',
          second: '2-digit',
        })
      )

      // Step 2: Run AI processing in background to enrich with summary + tags
      // This does NOT block the save — note is already persisted
      processNote(rawText, saved.id)
        .then((aiResult) => {
          if (aiResult && aiResult.formatted_content) {
            setFormatted(aiResult.formatted_content)
          }
          // Update the note in store with AI enrichments
          if (aiResult) {
            const enriched = {
              ...saved,
              formatted_content: aiResult.formatted_content || saved.formatted_content,
              summary: aiResult.summary || '',
              tags: aiResult.tags || [],
            }
            updateNoteInStore(enriched)
          }
        })
        .catch((err) => {
          console.warn('AI enrichment failed (note is saved):', err)
        })

    } catch (err) {
      console.error('Save failed:', err)
      toast.error('Save failed — please try again')
    } finally {
      setIsSaving(false)
    }
  }

  const selectedCat = categories.find((c) => c.id === categoryId)

  if (pageLoading) {
    return (
      <div className="h-screen flex items-center justify-center">
        <div className="w-8 h-8 border-2 border-[var(--color-brand)] border-t-transparent rounded-full spinner" />
      </div>
    )
  }

  return (
    <div className="h-screen flex flex-col bg-white">
      {/* Top bar */}
      <div className="flex items-center justify-between px-4 h-14 border-b border-[var(--color-border)] shrink-0 gap-3">
        {/* Left */}
        <Link
          to="/"
          className="flex items-center gap-2 shrink-0 text-[var(--color-secondary)] hover:text-[var(--color-primary)] transition-colors"
        >
          <ArrowLeft size={18} />
          <span className="text-lg font-bold font-serif text-[var(--color-primary)] hidden sm:inline">
            NoteWise
          </span>
        </Link>

        {/* Center: Title */}
        <input
          type="text"
          placeholder="Note title..."
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          className="flex-1 text-center text-xl font-serif font-semibold text-[var(--color-primary)] placeholder:text-[#c0c0c0] outline-none border-none bg-transparent min-w-0"
          id="editor-title-input"
        />

        {/* Right */}
        <div className="flex items-center gap-2 shrink-0">
          {/* Category dropdown */}
          <div className="relative hidden sm:block" ref={catDropdownRef}>
            <button
              onClick={() => setCatDropdownOpen(!catDropdownOpen)}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-full border border-[var(--color-border)] text-sm font-sans text-[var(--color-secondary)] hover:bg-[var(--color-search-bg)] transition-colors cursor-pointer"
              id="editor-category-btn"
            >
              {selectedCat ? (
                <>
                  <span>{selectedCat.icon}</span>
                  <span>{selectedCat.name}</span>
                </>
              ) : (
                <span>Category</span>
              )}
              <ChevronDown size={14} />
            </button>
            {catDropdownOpen && (
              <div className="absolute right-0 top-full mt-1 w-48 bg-white rounded-xl shadow-lg border border-[var(--color-border)] py-1.5 z-50 animate-fade-in-up">
                <button
                  onClick={() => { setCategoryId(''); setCatDropdownOpen(false) }}
                  className="w-full text-left px-4 py-2 text-sm font-sans text-[var(--color-secondary)] hover:bg-[var(--color-search-bg)] transition-colors cursor-pointer"
                >
                  None
                </button>
                {categories.map((cat) => (
                  <button
                    key={cat.id}
                    onClick={() => { setCategoryId(cat.id); setCatDropdownOpen(false) }}
                    className="w-full text-left flex items-center gap-2 px-4 py-2 text-sm font-sans text-[var(--color-primary)] hover:bg-[var(--color-search-bg)] transition-colors cursor-pointer"
                  >
                    <span>{cat.icon}</span>
                    <span>{cat.name}</span>
                  </button>
                ))}
              </div>
            )}
          </div>

          <ExportDropdown noteId={savedId} noteTitle={title || 'note'} />

          <button
            onClick={handleSave}
            disabled={isSaving}
            className="flex items-center gap-1.5 px-4 py-1.5 rounded-full bg-[var(--color-brand)] text-white text-sm font-medium hover:bg-[var(--color-brand-hover)] transition-colors disabled:opacity-50 cursor-pointer"
            id="editor-save-btn"
          >
            <Save size={15} />
            <span>{isSaving ? 'Saving...' : savedId ? 'Update' : 'Save'}</span>
          </button>
        </div>
      </div>

      {/* Split panels */}
      <div className="flex flex-col md:flex-row flex-1 overflow-hidden">
        <div className="w-full md:w-1/2 h-1/2 md:h-full">
          <LeftPanel
            rawText={rawText}
            onRawTextChange={setRawText}
            onPaste={handlePaste}
            charCount={rawText.length}
          />
        </div>
        <div className="w-full md:w-1/2 h-1/2 md:h-full">
          <RightPanel
            formatted={formatted}
            wordCount={wordCount}
            readTime={readTime}
            isLoading={isFormatting}
          />
        </div>
      </div>

      {/* Status bar */}
      <StatusBar
        isFormatting={isFormatting}
        lastSaved={lastSaved}
        imageCount={imageCount}
      />
    </div>
  )
}
