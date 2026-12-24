export function PackageCardSkeleton() {
  return (
    <div
      className="bg-white border border-stone-200/80 rounded-xl overflow-hidden flex flex-col h-full animate-pulse"
      aria-hidden="true"
    >
      <div className="aspect-[16/9] lg:aspect-[2.2/1] w-full bg-stone-200/70" />
      <div className="p-5 flex-1 flex flex-col gap-3">
        <div className="h-3 w-20 bg-stone-200/80 rounded" />
        <div className="h-5 w-3/4 bg-stone-200 rounded" />
        <div className="h-4 w-full bg-stone-100 rounded" />
        <div className="h-4 w-2/3 bg-stone-100 rounded" />
        <div className="mt-auto pt-4 border-t border-stone-100 flex items-center justify-between">
          <div className="h-5 w-24 bg-stone-200 rounded" />
          <div className="h-8 w-24 bg-stone-200 rounded-lg" />
        </div>
      </div>
    </div>
  )
}

export function PageSkeleton({ cards = 6 }) {
  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12" role="status" aria-label="Loading content">
      <div className="h-8 w-64 bg-stone-200 rounded-lg animate-pulse mb-3" />
      <div className="h-4 w-96 max-w-full bg-stone-100 rounded animate-pulse mb-8" />
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
        {Array.from({ length: cards }).map((_, idx) => (
          <PackageCardSkeleton key={idx} />
        ))}
      </div>
    </div>
  )
}

export function EmptyState({ icon: Icon, title, description, actionLabel, onAction }) {
  return (
    <div className="flex flex-col items-center justify-center text-center py-16 px-6 rounded-2xl border border-dashed border-stone-300 bg-stone-50/60">
      {Icon && (
        <div className="w-12 h-12 rounded-full bg-stone-100 border border-stone-200 flex items-center justify-center text-stone-500 mb-4">
          <Icon className="w-6 h-6" />
        </div>
      )}
      <h3 className="text-lg font-semibold text-stone-900 mb-1.5">{title}</h3>
      {description && (
        <p className="text-sm text-stone-500 max-w-md mb-5">{description}</p>
      )}
      {actionLabel && onAction && (
        <button
          type="button"
          onClick={onAction}
          className="px-4 py-2 rounded-lg bg-amber-600 text-white text-sm font-semibold hover:bg-amber-700 transition-colors"
        >
          {actionLabel}
        </button>
      )}
    </div>
  )
}
