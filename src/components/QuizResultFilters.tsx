import { useEffect, useRef, useState } from 'react'
import { ChevronDown, ChevronUp } from 'lucide-react'

export type ResultFilter = 'all' | 'correct' | 'incorrect' | 'unattempted'

interface Props {
  tags: string[]
  statusFilter: ResultFilter
  tagFilter: string | null
  onStatusFilterChange: (filter: ResultFilter) => void
  onTagFilterChange: (tag: string | null) => void
}

export function QuizResultFilters({
  tags,
  statusFilter,
  tagFilter,
  onStatusFilterChange,
  onTagFilterChange,
}: Props) {
  const [tagsExpanded, setTagsExpanded] = useState(false)
  const [hasMultipleTagRows, setHasMultipleTagRows] = useState(false)
  const tagListRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const tagList = tagListRef.current
    if (!tagList || tagsExpanded) return

    function measureTagRows() {
      if (tagList) setHasMultipleTagRows(tagList.scrollHeight > tagList.clientHeight + 1)
    }

    measureTagRows()
    const observer = new ResizeObserver(measureTagRows)
    observer.observe(tagList)
    return () => observer.disconnect()
  }, [tags, tagsExpanded])

  return (
    <>
      {tags.length > 0 && (
        <div className="mt-5" aria-label="Filter questions by tag">
          <p className="mb-3 text-xs font-bold uppercase tracking-[0.16em] text-muted">Topics / micro themes</p>
          <div className="flex items-start gap-2">
            <div
              ref={tagListRef}
              className={`flex min-w-0 flex-1 flex-wrap gap-2 overflow-hidden ${
                tagsExpanded ? '' : 'max-h-10'
              }`}
            >
              <button
                type="button"
                onClick={() => onTagFilterChange(null)}
                className={`shrink-0 rounded-full border px-3 py-1.5 text-xs font-bold transition ${
                  tagFilter === null
                    ? 'border-brand bg-brand text-zinc-950'
                    : 'border-line bg-surface text-zinc-300 hover:border-interactive'
                }`}
              >
                All topics
              </button>
              {tags.map((tag) => (
                <button
                  key={tag}
                  type="button"
                  onClick={() => onTagFilterChange(tag)}
                  className={`shrink-0 rounded-full border px-3 py-1.5 text-xs font-bold transition ${
                    tagFilter === tag
                      ? 'border-blue-400 bg-blue-500/20 text-blue-200'
                      : 'border-line bg-surface text-zinc-300 hover:border-blue-400/40 hover:text-blue-200'
                  }`}
                >
                  {tag}
                </button>
              ))}
            </div>
            {hasMultipleTagRows && (
              <button
                type="button"
                onClick={() => setTagsExpanded((expanded) => !expanded)}
                aria-expanded={tagsExpanded}
                aria-label={tagsExpanded ? 'Collapse topic tags' : 'Expand topic tags'}
                className="grid h-8 w-8 shrink-0 place-items-center rounded-lg border border-line bg-surface text-zinc-300 hover:border-interactive hover:text-zinc-100"
              >
                {tagsExpanded ? <ChevronUp size={16} /> : <ChevronDown size={16} />}
              </button>
            )}
          </div>
        </div>
      )}

      <div className="mt-7 flex flex-wrap gap-2">
        {(['all', 'correct', 'incorrect', 'unattempted'] as ResultFilter[]).map((item) => (
          <button
            key={item}
            type="button"
            onClick={() => onStatusFilterChange(item)}
            className={`rounded-lg px-4 py-2 text-sm font-bold capitalize ${
              statusFilter === item ? 'bg-brand text-zinc-950' : 'border border-line bg-surface text-zinc-300 hover:border-interactive'
            }`}
          >
            {item === 'all' ? 'All questions' : item}
          </button>
        ))}
      </div>
    </>
  )
}
