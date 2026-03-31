const TABS = [
  { id: 'single', label: 'Single URL', icon: 'link' },
  { id: 'bulk',   label: 'Bulk Paste',  icon: 'format_list_bulleted' },
  { id: 'upload', label: 'Upload File', icon: 'upload_file' },
]

export default function TabBar({ activeTab, onChange }) {
  return (
    <div className="bg-surface-container-low rounded-xl p-2 max-w-3xl mx-auto mb-4 flex gap-2">
      {TABS.map((tab) => {
        const isActive = activeTab === tab.id
        return (
          <button
            key={tab.id}
            onClick={() => onChange(tab.id)}
            className={`flex-1 flex items-center justify-center gap-2 py-3 px-4 rounded-lg font-medium transition-all text-sm ${
              isActive
                ? 'bg-surface-container-lowest text-primary font-semibold shadow-sm'
                : 'text-on-surface-variant hover:bg-surface-container-high'
            }`}
          >
            <span className="material-symbols-outlined text-[1.1rem]">{tab.icon}</span>
            {tab.label}
          </button>
        )
      })}
    </div>
  )
}
