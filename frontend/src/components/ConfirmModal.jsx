import React, { useEffect } from 'react'

export default function ConfirmModal({ isOpen, onClose, onConfirm, title, message }) {
  // Close on escape key
  useEffect(() => {
    const handleEsc = (e) => {
      if (e.key === 'Escape') onClose()
    }
    if (isOpen) {
      window.addEventListener('keydown', handleEsc)
      document.body.style.overflow = 'hidden'
    }
    return () => {
      window.removeEventListener('keydown', handleEsc)
      document.body.style.overflow = 'unset'
    }
  }, [isOpen, onClose])

  if (!isOpen) return null

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/40 backdrop-blur-[2px] animate-fade-in p-4">
      <div 
        className="bg-white rounded-2xl w-full max-w-[360px] p-6 shadow-2xl transform transition-all animate-fade-in-up border border-[var(--color-border)]"
        onClick={e => e.stopPropagation()}
      >
        <h3 className="text-xl font-bold font-sans text-[var(--color-primary)] mb-2 tracking-tight">
          {title}
        </h3>
        <p className="text-[15px] text-[var(--color-secondary)] mb-8 leading-relaxed">
          {message}
        </p>
        
        <div className="flex justify-end gap-3">
          <button
            onClick={onClose}
            className="px-5 py-2.5 rounded-xl text-[14px] font-semibold text-[var(--color-secondary)] hover:bg-[var(--color-search-bg)] hover:text-[var(--color-primary)] transition-colors"
          >
            Cancel
          </button>
          <button
            onClick={onConfirm}
            className="px-5 py-2.5 rounded-xl bg-red-500 text-white text-[14px] font-semibold shadow-sm hover:bg-red-600 hover:shadow-md transition-all active:scale-95"
          >
            Delete Note
          </button>
        </div>
      </div>
    </div>
  )
}
