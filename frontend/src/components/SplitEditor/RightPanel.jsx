import { FileText } from 'lucide-react'
import MarkdownRenderer from '../MarkdownRenderer'

function SkeletonLines() {
  return (
    <div className="space-y-4 p-5 animate-fade-in">
      {Array.from({ length: 8 }).map((_, i) => (
        <div
          key={i}
          className="skeleton h-4 rounded"
          style={{ width: `${70 + (i * 13) % 30}%`, animationDelay: `${i * 100}ms` }}
        />
      ))}
    </div>
  )
}

export default function RightPanel({ formatted, wordCount, readTime, isLoading }) {
  return (
    <div className="flex flex-col h-full">
      {/* Header */}
      <div className="flex items-center justify-between px-5 py-2.5 border-b border-[var(--color-border)] bg-white">
        <span className="text-[10px] font-sans font-semibold uppercase tracking-widest text-[var(--color-secondary)]">
          Formatted Preview
        </span>
        <div className="flex items-center gap-3">
          {wordCount > 0 && (
            <span className="text-xs font-sans text-[var(--color-secondary)]">
              {wordCount.toLocaleString()} words
            </span>
          )}
          {readTime > 0 && (
            <span className="text-xs font-sans font-medium text-white bg-[var(--color-brand)] px-2.5 py-0.5 rounded-full">
              {readTime} min read
            </span>
          )}
        </div>
      </div>

      {/* Content */}
      <div className="flex-1 overflow-y-auto p-5">
        {isLoading ? (
          <SkeletonLines />
        ) : formatted ? (
          <div className="animate-fade-in">
            <MarkdownRenderer content={formatted} />
          </div>
        ) : (
          <div className="flex flex-col items-center justify-center h-full text-center text-[var(--color-secondary)]">
            <div className="w-16 h-16 rounded-full bg-[var(--color-search-bg)] flex items-center justify-center mb-4">
              <FileText size={28} className="text-[var(--color-secondary)]" />
            </div>
            <p className="text-sm font-sans">Your formatted note will appear here</p>
            <p className="text-xs font-sans mt-1 opacity-70">
              Paste or type content in the left panel
            </p>
          </div>
        )}
      </div>
    </div>
  )
}
