export default function Header() {
  return (
    <header className="fixed top-0 w-full z-50 bg-white/80 backdrop-blur-xl border-b border-outline-variant/20 transition-all duration-300">
      <nav className="flex justify-between items-center px-8 py-4 max-w-full mx-auto">
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 rounded-lg bg-primary flex items-center justify-center">
            <span className="material-symbols-outlined text-white text-[1rem]">download</span>
          </div>
          <span className="text-xl font-bold tracking-tight text-slate-900">ImageDownloader</span>
        </div>
        <div className="flex items-center gap-3 text-xs font-semibold text-on-surface-variant">
          <span className="material-symbols-outlined text-[1rem]">database</span>
          IndexedDB powered
        </div>
      </nav>
    </header>
  )
}
