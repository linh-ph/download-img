const FORMATS = ['JPG', 'PNG', 'WEBP']

export default function FormatToggle({ value, onChange }) {
  return (
    <div className="flex bg-surface-container-high p-1 rounded-full">
      {FORMATS.map((fmt) => (
        <button
          key={fmt}
          onClick={() => onChange(fmt)}
          className={`px-4 py-1 text-xs font-bold rounded-full transition-all ${
            value === fmt
              ? 'bg-primary text-white'
              : 'text-on-surface-variant hover:text-on-surface'
          }`}
        >
          {fmt}
        </button>
      ))}
    </div>
  )
}
