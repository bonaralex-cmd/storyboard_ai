import React from 'react';
import { HomePage } from './components/HomePage';
import { LoadingPage } from './components/LoadingPage';
import { OutputPage } from './components/OutputPage';
import { useJob } from './core/hooks/useJob';
import { AlertCircle } from 'lucide-react';

function App() {
  const {
    jobId,
    status,
    progress,
    progressText,
    data,
    error,
    startJob,
    searchJob,
    saveNarration,
    regenerateScene,
    generateFinalVideo,
    videoStatus,
    videoUrl
  } = useJob();

  return (
    <>
      {/* Error Overlay */}
      {error && (
        <div className="fixed top-4 left-1/2 -translate-x-1/2 z-[100] max-w-md w-full px-4">
          <div className="bg-red-500/10 border border-red-500/20 backdrop-blur-md text-red-200 p-4 rounded-xl flex items-center gap-3 shadow-2xl animate-in fade-in slide-in-from-top-2">
            <AlertCircle className="w-5 h-5 text-red-400 shrink-0" />
            <p className="text-sm">{error}</p>
            <button onClick={() => window.location.reload()} className="ml-auto text-xs hover:text-white underline">Reload</button>
          </div>
        </div>
      )}

      {/* View Logic */}
      {status === 'IDLE' && (
        <HomePage
          onGenerate={startJob}
          onSearch={searchJob}
          isLoading={false}
        />
      )}

      {status === 'POLLING' && (
        <LoadingPage
          progress={progress}
          statusText={progressText}
        />
      )}

      {status === 'COMPLETED' && data && (
        <OutputPage
          data={data}
          onSave={saveNarration}
          onRegenerate={regenerateScene}
          onGenerateVideo={generateFinalVideo}
          videoStatus={videoStatus}
          videoUrl={videoUrl}
        />
      )}

      {/* Fallback for Error State (Reset to Home but show error above) */}
      {status === 'ERROR' && (
        <HomePage
          onGenerate={startJob}
          onSearch={searchJob}
          isLoading={false}
        />
      )}
    </>
  );
}

export default App;
