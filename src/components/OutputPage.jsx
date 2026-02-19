import React, { useState, useEffect } from 'react';
import { Download, Edit2, CheckCircle2, Video, PlayCircle, Save, Grid, MoreVertical, ZoomIn, ChevronRight, LayoutGrid } from 'lucide-react';

export const OutputPage = ({ data, onSave, onRegenerate, onGenerateVideo, videoStatus, videoUrl }) => {
    const [localNarrations, setLocalNarrations] = useState([]);
    const [isSaving, setIsSaving] = useState(false);
    const [saveSuccess, setSaveSuccess] = useState(false);
    const [regeneratingScene, setRegeneratingScene] = useState(null);
    const [selectedImage, setSelectedImage] = useState(null);

    // Initialize local state when data loads
    useEffect(() => {
        if (data && data.narasi) {
            const narrations = typeof data.narasi === 'string'
                ? data.narasi.split('\n')
                : data.narasi;
            setLocalNarrations(narrations);
        }
    }, [data]);

    const handleNarrationChange = (index, newValue) => {
        const updated = [...localNarrations];
        updated[index] = newValue;
        setLocalNarrations(updated);
        setSaveSuccess(false);
    };

    const handleSave = async () => {
        setIsSaving(true);
        try {
            await onSave(localNarrations);
            setSaveSuccess(true);
            setTimeout(() => setSaveSuccess(false), 3000);
        } catch (error) {
            alert("Failed to save narration. Please try again.");
        } finally {
            setIsSaving(false);
        }
    };

    const handleRegenerateClick = async (index) => {
        if (regeneratingScene !== null) return;

        try {
            setRegeneratingScene(index);
            await onRegenerate(index); // Fix: Remove + 1, index is already correct
        } catch (error) {
            alert("Failed to regenerate image. See console for details.");
        } finally {
            setRegeneratingScene(null);
        }
    };

    const handleDownload = async (url, filename) => {
        try {
            const response = await fetch(url);
            const blob = await response.blob();
            const blobUrl = window.URL.createObjectURL(blob);
            const link = document.createElement('a');
            link.href = blobUrl;
            link.download = filename;
            document.body.appendChild(link);
            link.click();
            document.body.removeChild(link);
            window.URL.revokeObjectURL(blobUrl);
        } catch (error) {
            console.error("Download failed:", error);
            window.open(url, '_blank');
        }
    };

    // Parse Image URLs
    const imageUrls = React.useMemo(() => {
        if (!data?.image_urls) return [];
        return typeof data.image_urls === 'string'
            ? JSON.parse(data.image_urls)
            : data.image_urls;
    }, [data?.image_urls]);

    // Parse Base Image
    // User confirmed Base Image is the first item in image_urls
    const baseImage = imageUrls.length > 0 ? imageUrls[0] : (data?.['base image'] || '');

    // Check for changes
    const hasChanges = JSON.stringify(localNarrations) !== JSON.stringify(
        typeof data?.narasi === 'string' ? data.narasi.split('\n') : data?.narasi
    );

    return (
        <div className="min-h-screen bg-background-light dark:bg-background-dark text-white font-display">
            {/* Top Navigation */}
            <header className="sticky top-0 z-50 w-full border-b border-white/10 bg-background-dark/80 backdrop-blur-md px-6 py-3">
                <div className="max-w-7xl mx-auto flex items-center justify-between">
                    <div className="flex items-center gap-6">
                        <div className="flex items-center gap-2 text-primary">
                            <span className="material-symbols-outlined text-3xl">auto_awesome_motion</span>
                            <h1 className="text-xl font-bold tracking-tight">MG x Korean <span className="text-primary">AI Storyboard</span></h1>
                        </div>
                        <nav className="hidden md:flex items-center gap-6 text-sm font-medium text-white/60">
                            <a href="#" className="hover:text-primary transition-colors text-white">Dashboard</a>
                        </nav>
                    </div>
                    <div className="flex items-center gap-4">
                        <button
                            onClick={handleSave}
                            disabled={!hasChanges || isSaving}
                            className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-bold transition-all ${hasChanges
                                ? 'bg-primary text-white hover:bg-primary/90'
                                : saveSuccess
                                    ? 'bg-green-500/20 text-green-400'
                                    : 'bg-white/5 text-white/30'
                                }`}
                        >
                            {isSaving ? 'Saving...' : saveSuccess ? 'Saved!' : 'Save Changes'}
                        </button>
                    </div>
                </div>
            </header>

            <main className="max-w-7xl mx-auto px-6 py-10">
                {/* Breadcrumbs & Header */}
                <div className="mb-10 animate-in fade-in slide-in-from-bottom-4 duration-700">
                    <nav className="flex items-center gap-2 text-sm text-white/40 mb-4">
                        <span>Dashboard</span>
                        <ChevronRight className="w-3 h-3" />
                        <span>Project</span>
                        <ChevronRight className="w-3 h-3" />
                        <span className="text-primary">Storyboard Output</span>
                    </nav>
                    <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
                        <div>
                            <h2 className="text-4xl font-bold tracking-tight mb-2">Sequence Generation</h2>
                            <p className="text-white/50 max-w-2xl">
                                Project ID: <span className="text-white font-mono">{data?.job_id || 'Unknown'}</span>.
                                Visual style locked to prompts.
                            </p>
                        </div>
                        <div className="flex gap-4 text-xs font-mono uppercase tracking-widest text-white/40">
                            <div className="px-3 py-1 rounded bg-white/5 border border-white/10">Resolution: 1024x576</div>
                            <div className="px-3 py-1 rounded bg-white/5 border border-white/10">Frames: {imageUrls.length}</div>
                        </div>
                    </div>
                </div>

                {/* Base Image Section */}
                {baseImage && (
                    <section className="mb-16 animate-in fade-in slide-in-from-bottom-8 duration-700 delay-200">
                        <div className="flex items-center gap-3 mb-6">
                            <div className="h-px grow bg-white/10"></div>
                            <h3 className="text-sm font-bold uppercase tracking-widest text-primary shrink-0">Base Image Reference</h3>
                            <div className="h-px grow bg-white/10"></div>
                        </div>
                        <div className="relative group overflow-hidden rounded-xl border border-primary/30 shadow-[0_0_30px_rgba(37,123,244,0.15)] bg-background-dark/50 p-2">
                            <div className="aspect-video w-full overflow-hidden rounded-lg relative">
                                <img
                                    src={baseImage}
                                    alt="Base Reference"
                                    title={baseImage}
                                    className="w-full h-full object-cover grayscale-[0.2] group-hover:grayscale-0 transition-all duration-700"
                                />
                                <div className="absolute inset-0 bg-gradient-to-t from-background-dark/80 via-transparent to-transparent opacity-60"></div>
                                <div className="absolute bottom-6 left-6 right-6 flex items-end justify-between">
                                    <div>
                                        <span className="px-2 py-0.5 rounded-full bg-secondary text-[10px] font-bold text-background-dark uppercase tracking-wider mb-2 inline-block">
                                            Master Frame 01
                                        </span>
                                        <h4 className="text-2xl font-bold text-white">Visual Foundation</h4>
                                        <p className="text-white/70 text-sm">Primary reference for lighting, atmosphere, and architectural style.</p>
                                    </div>
                                    <button
                                        onClick={() => handleDownload(baseImage, 'base_image.jpg')}
                                        className="flex items-center gap-2 px-5 py-2.5 rounded-lg bg-white/10 hover:bg-white/20 backdrop-blur-md text-white font-medium transition-all border border-white/10"
                                    >
                                        <Download className="w-4 h-4" />
                                        Download Base
                                    </button>
                                </div>
                            </div>
                        </div>
                    </section>
                )}

                {/* Storyboard Grid Section */}
                <section className="animate-in fade-in slide-in-from-bottom-12 duration-700 delay-300">
                    <div className="flex items-center justify-between mb-8">
                        <h3 className="text-2xl font-bold">Storyboard Sequence <span className="text-primary ml-2 font-light">{Math.max(0, imageUrls.length - 1)} Frames</span></h3>
                        <div className="flex items-center gap-2">
                            <button className="p-2 rounded hover:bg-white/5 text-white/40 hover:text-white transition-colors">
                                <LayoutGrid className="w-5 h-5" />
                            </button>
                        </div>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
                        {imageUrls.slice(1).map((url, i) => {
                            const originalIndex = i + 1; // Index in imageUrls (1-based)
                            const narrationIndex = i;    // Index in localNarrations (0-based)

                            const narrationText = localNarrations[narrationIndex] || "";
                            const isRegenerating = regeneratingScene === originalIndex;

                            return (
                                <div key={originalIndex} className="group flex flex-col bg-white/5 rounded-xl border border-white/10 hover:border-primary/50 transition-all duration-300 overflow-hidden hover:shadow-[0_0_20px_rgba(37,123,244,0.1)]">
                                    {/* Image Area - Click opens modal */}
                                    <div
                                        className="aspect-video relative overflow-hidden bg-black/50 cursor-pointer"
                                        onClick={() => setSelectedImage({
                                            url,
                                            narration: narrationText,
                                            index: narrationIndex, // Use narration index for updates
                                            displayIndex: originalIndex // Use original index for labels
                                        })}
                                        onContextMenu={(e) => e.preventDefault()} // Disable Right Click
                                    >
                                        <img
                                            src={url}
                                            alt={`Frame ${originalIndex + 1}`}
                                            className={`w-full h-full object-cover group-hover:scale-105 transition-transform duration-700 ${isRegenerating ? 'opacity-50 blur-sm' : ''} pointer-events-none`}
                                        />

                                        <div className="absolute top-2 left-2 px-2 py-1 rounded bg-black/60 backdrop-blur text-[10px] font-mono text-white/80 border border-white/10">
                                            FRAME {String(originalIndex + 1).padStart(2, '0')}
                                        </div>

                                        {isRegenerating && (
                                            <div className="absolute inset-0 flex items-center justify-center">
                                                <div className="w-8 h-8 border-2 border-primary border-t-transparent rounded-full animate-spin"></div>
                                            </div>
                                        )}

                                        <div className="absolute inset-0 bg-primary/20 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center pointer-events-none">
                                            <div className="p-2 bg-black/50 rounded-full hover:bg-primary transition-colors transform scale-0 group-hover:scale-100 duration-300">
                                                <ZoomIn className="w-6 h-6 text-white" />
                                            </div>
                                        </div>
                                    </div>

                                    {/* Content Area */}
                                    <div className="p-4 flex flex-col grow">
                                        <div className="flex items-center justify-between mb-3">
                                            <button
                                                onClick={() => handleRegenerateClick(originalIndex)}
                                                disabled={isRegenerating}
                                                className="text-white/40 hover:text-secondary transition-colors text-[10px] font-bold uppercase tracking-widest flex items-center gap-1 disabled:opacity-50"
                                            >
                                                <span className="material-symbols-outlined text-sm">refresh</span>
                                                Regenerate
                                            </button>
                                            <button
                                                onClick={() => handleDownload(url, `Scene_${originalIndex}.jpg`)}
                                                className="text-primary hover:text-primary/80 transition-colors flex items-center gap-1.5 text-xs font-bold uppercase tracking-widest"
                                            >
                                                <Download className="w-3 h-3" />
                                                Save
                                            </button>
                                        </div>

                                        <div className="relative group/edit grow">
                                            <textarea
                                                value={narrationText}
                                                onChange={(e) => handleNarrationChange(narrationIndex, e.target.value)}
                                                className="w-full bg-transparent text-sm text-white/70 leading-relaxed font-sans italic border border-transparent rounded hover:border-white/10 focus:border-primary/50 focus:bg-white/5 focus:outline-none focus:text-white transition-all resize-none h-24 custom-scrollbar"
                                                placeholder="Enter narration..."
                                            />
                                            <div className="absolute -top-1 -right-1 pointer-events-none opacity-0 group-hover/edit:opacity-100 transition-opacity">
                                                <Edit2 className="w-3 h-3 text-white/30" />
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            );
                        })}
                    </div>
                </section>

                {/* Final Video Generation Section */}
                <section className="mt-20 relative rounded-3xl overflow-hidden bg-gradient-to-br from-background-dark to-black border border-white/10 p-8 md:p-12 text-center space-y-8 shadow-2xl">
                    <div className="absolute inset-0 opacity-20" style={{ backgroundImage: "url('https://grainy-gradients.vercel.app/noise.svg')" }}></div>
                    <div className="relative z-10 flex flex-col items-center justify-center space-y-6">

                        <div className="w-16 h-16 rounded-full bg-primary/10 flex items-center justify-center mb-2 border border-primary/20 shadow-[0_0_30px_rgba(37,123,244,0.2)]">
                            <Video className="w-8 h-8 text-primary" />
                        </div>

                        <h3 className="text-3xl md:text-4xl font-bold text-white tracking-tight">
                            Ready to Animate?
                        </h3>
                        <p className="text-white/50 max-w-xl mx-auto text-lg font-light">
                            Transform your storyboard into a cinematic video with AI-generated narration, motion, and stitching.
                        </p>

                        {videoStatus === 'READY' && videoUrl ? (
                            <div className="w-full max-w-4xl mx-auto space-y-6 animate-in fade-in zoom-in duration-500">
                                <div className="aspect-video w-full bg-black rounded-2xl overflow-hidden border border-white/20 shadow-[0_0_50px_rgba(37,123,244,0.2)] relative group">
                                    <video
                                        src={videoUrl}
                                        controls
                                        className="w-full h-full object-contain"
                                        poster={baseImage}
                                    />
                                </div>
                                <div className="flex justify-center gap-4">
                                    <button
                                        onClick={() => handleDownload(videoUrl, 'final-storyboard-video.mp4')}
                                        className="flex items-center gap-2 px-8 py-4 bg-primary hover:bg-primary/90 text-white rounded-xl font-bold transition-all shadow-[0_0_20px_rgba(37,123,244,0.4)] hover:scale-105"
                                    >
                                        <Download className="w-5 h-5" />
                                        Download Final Video
                                    </button>
                                </div>
                            </div>
                        ) : (
                            <button
                                onClick={onGenerateVideo}
                                disabled={videoStatus === 'GENERATING'}
                                className={`group relative px-8 py-4 rounded-xl font-bold text-lg transition-all duration-300 ${videoStatus === 'GENERATING'
                                    ? 'bg-white/10 text-white/50 cursor-not-allowed'
                                    : 'bg-white text-black hover:bg-primary/10 hover:text-primary hover:scale-105 hover:shadow-[0_0_30px_rgba(255,255,255,0.1)]'
                                    }`}
                            >
                                {videoStatus === 'GENERATING' ? (
                                    <div className="flex items-center gap-3">
                                        <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                                        <span>Generating Video (This may take 5-10 mins)...</span>
                                    </div>
                                ) : (
                                    <div className="flex items-center gap-3">
                                        <PlayCircle className="w-6 h-6 group-hover:text-primary transition-colors" />
                                        <span>Generate Final Video</span>
                                    </div>
                                )}
                            </button>
                        )}

                        {videoStatus === 'GENERATING' && (
                            <p className="text-sm text-white/40 animate-pulse">
                                Please check back in a few minutes. You can keep editing while we work.
                            </p>
                        )}
                    </div>
                </section>

                {/* Footer */}
                <footer className="mt-20 border-t border-white/5 py-10">
                    <div className="flex flex-col md:flex-row items-center justify-between gap-6 text-white/30 text-xs">
                        <div className="flex items-center gap-4">
                            <span className="font-bold text-white/50 tracking-widest">MG x Korean AI Storyboard</span>
                            <span>© 2024 Storyboard Engine v2.4.0</span>
                        </div>
                    </div>
                </footer>
            </main>

            {/* Image Modal */}
            {selectedImage && (
                <div
                    className="fixed inset-0 z-[100] bg-black/90 backdrop-blur-xl flex items-center justify-center p-4 md:p-8 animate-in fade-in duration-200"
                    onClick={() => setSelectedImage(null)}
                >
                    <div
                        className="bg-background-dark border border-white/10 rounded-2xl w-full max-w-6xl h-[85vh] flex flex-col md:flex-row shadow-2xl overflow-hidden"
                        onClick={e => e.stopPropagation()}
                    >
                        {/* Image Section (Large) */}
                        <div className="relative flex-1 bg-black flex items-center justify-center group" onContextMenu={(e) => e.preventDefault()}>
                            <img
                                src={selectedImage.url}
                                alt={`Scene ${selectedImage.displayIndex + 1}`}
                                className="max-w-full max-h-full object-contain pointer-events-none select-none"
                            />
                            <div className="absolute bottom-6 right-6 opacity-0 group-hover:opacity-100 transition-opacity">
                                <button
                                    onClick={() => handleDownload(selectedImage.url, `Scene_${selectedImage.displayIndex}.jpg`)}
                                    className="flex items-center gap-2 px-6 py-3 bg-white text-black hover:bg-primary hover:text-white rounded-full font-bold shadow-lg transition-all transform hover:scale-105"
                                >
                                    <Download className="w-5 h-5" />
                                    Download Scan
                                </button>
                            </div>
                        </div>

                        {/* Sidebar Info */}
                        <div className="w-full md:w-[350px] border-l border-white/10 flex flex-col bg-background-light dark:bg-background-dark">
                            <div className="p-6 border-b border-white/10 flex justify-between items-center">
                                <div>
                                    <span className="text-primary text-[10px] uppercase font-bold tracking-widest">Selected Frame</span>
                                    <h3 className="text-2xl font-bold text-white">Scene {String(selectedImage.displayIndex + 1).padStart(2, '0')}</h3>
                                </div>
                                <button
                                    onClick={() => setSelectedImage(null)}
                                    className="p-2 hover:bg-white/10 rounded-full text-white/50 hover:text-white transition-colors"
                                >
                                    <span className="material-symbols-outlined">close</span>
                                </button>
                            </div>

                            <div className="p-6 flex-1 overflow-y-auto">
                                <label className="text-xs font-bold uppercase tracking-widest text-white/40 mb-3 block">Narration Script</label>
                                <textarea
                                    value={selectedImage.narration}
                                    onChange={(e) => {
                                        const newNarration = e.target.value;
                                        setSelectedImage(prev => ({ ...prev, narration: newNarration }));
                                        handleNarrationChange(selectedImage.index, newNarration);
                                    }}
                                    className="w-full h-64 bg-white/5 border border-white/10 rounded-xl p-4 text-white/80 font-serif leading-relaxed focus:outline-none focus:border-primary/50 resize-none header-font"
                                />
                                <div className="mt-4 flex gap-2">
                                    <button
                                        className="flex-1 py-3 bg-white/5 hover:bg-white/10 border border-white/10 rounded-lg text-sm font-medium text-white transition-colors flex items-center justify-center gap-2"
                                        onClick={() => handleRegenerateClick(selectedImage.displayIndex)}
                                    >
                                        <span className="material-symbols-outlined text-sm">refresh</span>
                                        Regenerate
                                    </button>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};
