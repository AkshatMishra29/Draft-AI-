export default function LeftPanel({ rawText, onRawTextChange, onPaste, charCount }) {
  return (
    <div className="flex flex-col h-full border-r border-[var(--color-border)]">
      {/* Header */}
      <div className="flex items-center justify-between px-5 py-2.5 border-b border-[var(--color-border)] bg-white">
        <span className="text-[10px] font-sans font-semibold uppercase tracking-widest text-[var(--color-secondary)]">
          Paste Your Content
        </span>
        <span className="text-xs font-sans text-[var(--color-secondary)]">
          {charCount.toLocaleString()} chars
        </span>
      </div>

      {/* Textarea */}
      <textarea
        value={rawText}
        onChange={(e) => onRawTextChange(e.target.value)}
        onPaste={onPaste}
        placeholder={`Paste or type your raw content here...\n\nTips:\n• Paste lecture notes, meeting notes, articles\n• Paste code snippets with any language\n• Paste lists, tables, or any structured text\n• The AI will detect the type and format it\n\nYour formatted preview will appear on the right →`}
        className="flex-1 w-full p-5 font-mono text-sm leading-relaxed bg-[var(--color-surface)] text-[var(--color-primary)] placeholder:text-[#b0b0b0] outline-none resize-none"
        id="editor-left-textarea"
        spellCheck={false}
      />
    </div>
  )
}
