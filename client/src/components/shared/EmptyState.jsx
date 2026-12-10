export default function EmptyState({ icon: Icon, illustration: Illustration, title, description, action }) {
  return (
    <div className="flex flex-col items-center justify-center text-center py-12 px-6 border border-[#E2E6EF] rounded-xl bg-white shadow-sm">
      {Illustration ? (
        <div className="mb-3">
          <Illustration className="w-20 h-20" />
        </div>
      ) : (
        Icon && (
          <div className="w-11 h-11 rounded-xl bg-[#EEF2FF] border border-[#C7D2FE] flex items-center justify-center text-[#5B6EE1] mb-3">
            <Icon className="w-5 h-5" />
          </div>
        )
      )}
      <h3 className="text-sm font-semibold text-[#1E2430]">{title}</h3>
      {description && (
        <p className="text-xs text-[#64748B] max-w-sm mt-1 leading-relaxed">{description}</p>
      )}
      {action && <div className="mt-4">{action}</div>}
    </div>
  );
}
