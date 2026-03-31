export default function Footer() {
  return (
    <footer className="bg-slate-50 w-full py-12 px-8 mt-20">
      <div className="flex flex-col md:flex-row justify-between items-center gap-6 max-w-7xl mx-auto">
        <p className="text-sm tracking-wide text-slate-500">
          © {new Date().getFullYear()} ImageDownloader · Professional Batch Utility
        </p>
        <div className="flex gap-8">
          {['Privacy Policy', 'Terms of Service', 'API Docs', 'Support'].map((link) => (
            <a
              key={link}
              href="#"
              className="text-sm tracking-wide text-slate-500 hover:text-slate-900 transition-colors"
            >
              {link}
            </a>
          ))}
        </div>
      </div>
    </footer>
  )
}
