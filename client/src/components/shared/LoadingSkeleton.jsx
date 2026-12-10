export default function LoadingSkeleton({ rows = 4, variant = 'list' }) {
  if (variant === 'messages') {
    return (
      <div className="space-y-4 p-5">
        {Array.from({ length: rows }).map((_, i) => (
          <div key={i} className="flex items-start gap-3 animate-pulse">
            <div className="w-9 h-9 rounded-md bg-[#E5E8ED] shrink-0" />
            <div className="flex-1 space-y-2">
              <div className="h-3 w-36 bg-[#E5E8ED] rounded" />
              <div className="h-3 w-4/5 bg-[#F1F3F6] rounded" />
              <div className="h-3 w-2/3 bg-[#F1F3F6] rounded" />
            </div>
          </div>
        ))}
      </div>
    );
  }

  return (
    <div className="space-y-2.5">
      {Array.from({ length: rows }).map((_, i) => (
        <div
          key={i}
          className="h-16 rounded-md bg-white border border-[#E5E8ED] p-3.5 animate-pulse flex items-center justify-between"
        >
          <div className="space-y-2 flex-1">
            <div className="h-3 w-48 bg-[#E5E8ED] rounded" />
            <div className="h-2.5 w-72 bg-[#F1F3F6] rounded" />
          </div>
          <div className="h-6 w-20 bg-[#F1F3F6] rounded" />
        </div>
      ))}
    </div>
  );
}
