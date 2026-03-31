import { useState } from 'react'
import Header from './components/Header'
import TabBar from './components/TabBar'
import SingleUrlPanel from './components/panels/SingleUrlPanel'
import BulkPastePanel from './components/panels/BulkPastePanel'
import UploadFilePanel from './components/panels/UploadFilePanel'
import Footer from './components/Footer'
import { useDownloadQueue } from './hooks/useDownloadQueue'

export default function App() {
  const [activeTab, setActiveTab] = useState('single')

  const {
    jobs,
    addJobs,
    removeJob,
    retryJob,
    downloadSingle,
    downloadZip,
  } = useDownloadQueue()

  return (
    <div className="min-h-screen flex flex-col">
      <Header />

      <main className="flex-1 pt-24 pb-32">
        {/* Hero */}
        <section className="max-w-5xl mx-auto px-6 py-20 text-center">
          <h1 className="text-display-lg text-on-surface mb-6">Ready to Batch.</h1>
          <p className="text-on-surface-variant text-lg max-w-2xl mx-auto mb-16 leading-relaxed">
            Transform high-volume image gathering into a serene, editorial workflow.
            Industrial-strength precision for the digital curator.
          </p>

          {/* Tab bar */}
          <TabBar activeTab={activeTab} onChange={setActiveTab} />

          {/* Panels */}
          <div className="mt-4">
            {activeTab === 'single' && (
              <SingleUrlPanel 
                onAddJobs={addJobs} 
                jobs={jobs}
                onDownloadSingle={downloadSingle}
                onRemove={removeJob}
              />
            )}
            {activeTab === 'bulk' && (
              <BulkPastePanel 
                onAddJobs={addJobs} 
                jobs={jobs}
                onDownloadZip={downloadZip}
                onDownloadSingle={downloadSingle}
                onRetry={retryJob}
                onRemove={removeJob}
              />
            )}
            {activeTab === 'upload' && (
              <UploadFilePanel 
                onAddJobs={addJobs} 
                jobs={jobs}
                onDownloadZip={downloadZip}
                onDownloadSingle={downloadSingle}
                onRetry={retryJob}
                onRemove={removeJob}
              />
            )}
          </div>
        </section>
      </main>

      <Footer />
    </div>
  )
}
