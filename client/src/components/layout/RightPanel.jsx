export default function RightPanel({ isOpen, onClose, children }) {
  if (!isOpen) return null;

  return (
    <>
      {/* Mobile / Tablet Drawer Backdrop */}
      <div
        className="fixed inset-0 bg-[#1E2533]/35 z-40 lg:hidden"
        onClick={onClose}
      />
      <aside
        aria-label="Contextual panel"
        className="fixed inset-y-0 right-0 z-50 w-full max-w-md bg-[#F1F3F6] border-l border-[#E5E8ED] shadow-xl lg:static lg:z-auto lg:w-[360px] xl:w-[400px] lg:shadow-none shrink-0 flex flex-col h-full"
      >
        {children}
      </aside>
    </>
  );
}
