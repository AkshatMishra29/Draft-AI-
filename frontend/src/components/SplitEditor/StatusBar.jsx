import { CheckCircle, Loader, Image } from 'lucide-react'

export default function StatusBar({ isFormatting, lastSaved, imageCount }) {
  return (
    <div className="flex items-center justify-between px-5 h-9 bg-[var(--color-surface)] border-t border-[var(--color-border)] text-xs font-sans text-[var(--color-secondary)] shrink-0">
      {/* Left: Status */}
      <div className="flex items-center gap-2">
        {isFormatting ? (
          <>
            <Loader size={12} className="spinner text-[var(--color-brand)]" />
            <span>Formatting...</span>
          </>
        ) : (
          <>
            <span className="w-2 h-2 rounded-full bg-[var(--color-brand)] inline-block" />
            <span>AI Ready</span>
          </>
        )}
      </div>

      {/* Center: Image count */}
      {imageCount > 0 && (
        <div className="flex items-center gap-1.5">
          <Image size={12} />
          <span>{imageCount} images found</span>
        </div>
      )}

      {/* Right: Save status */}
      <div className="flex items-center gap-1.5">
        {lastSaved ? (
          <>
            <CheckCircle size={12} className="text-[var(--color-brand)]" />
            <span>Saved {lastSaved}</span>
          </>
        ) : (
          <span className="opacity-60">Not saved yet</span>
        )}
      </div>
    </div>
  )
}
