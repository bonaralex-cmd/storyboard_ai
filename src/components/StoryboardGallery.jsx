import React, { useMemo, useState, useEffect } from 'react';
import { Download, Share2, Film, Save, Edit2, CheckCircle2, RotateCw, Video, PlayCircle } from 'lucide-react';

export const StoryboardGallery = ({ data, onSave, onRegenerate, onGenerateVideo, videoStatus, videoUrl }) => {
    const [localNarrations, setLocalNarrations] = useState([]);
    const [isSaving, setIsSaving] = useState(false);
    const [saveSuccess, setSaveSuccess] = useState(false);
    const [hasChanges, setHasChanges] = useState(false);

    // Removed useJob() call to use props instead

    const [openImage, setOpenImage] = useState(null);
    const [editingScene, setEditingScene] = useState(null);
    const [editValue, setEditValue] = useState("");
    const [regeneratingScene, setRegeneratingScene] = useState(null);
    // Memoize parsing logic to avoid re-runs
    const { images, narrations } = useMemo(() => {
        if (!data) return { images: [], narrations: [] };

        let parsedImages = [];
        let parsedNarrations = [];

        try {
            // Parse Images (JSON String -> Array)
            // Example input: '["url1", "url2"]'
            if (data.image_urls) {
                // Handle potential double stringification or plain array
                if (typeof data.image_urls === 'string') {
                    parsedImages = JSON.parse(data.image_urls);
                } else if (Array.isArray(data.image_urls)) {
                    parsedImages = data.image_urls;
                }
            }

            // Parse Narrations (Newline String -> Array)
            // Example input: "Story part 1\nStory part 2"
            if (data.narasi) {
                parsedNarrations = data.narasi.split('\n').filter(line => line.trim() !== '');
            }
        } catch (e) {
            console.error("Error parsing storyboard data", e);
        }

        return { images: parsedImages, narrations: parsedNarrations };
    }, [data]);

    // specific effect to initialize local state
    useEffect(() => {
        if (narrations.length > 0) {
            setLocalNarrations(narrations);
            setHasChanges(false);
        }
    }, [narrations]);

    const handleNarrationChange = (index, newValue) => {
        const updated = [...localNarrations];
        updated[index] = newValue;
        setLocalNarrations(updated);
        setHasChanges(true);
        setSaveSuccess(false);
    };

    const handleSave = async () => {
        setIsSaving(true);
        try {
            await onSave(localNarrations);
            setHasChanges(false);
            setSaveSuccess(true);
            setTimeout(() => setSaveSuccess(false), 3000); // Hide success message after 3s
        } catch (error) {
            console.error("Failed to save:", error);
            alert("Failed to save changes. Please try again.");
        } finally {
            setIsSaving(false);
        }
    };

    /**
     * Handles image regeneration
     */
    const handleRegenerateClick = async (index, e) => {
        e.stopPropagation(); // Prevent opening image modal
        if (regeneratingScene !== null) return; // Prevent multiple clicks

        try {
            setRegeneratingScene(index);
            // Scene index is 1-based (index + 1) because index 0 is Base Image
            // Wait: image_urls includes Base Image at index 0.
            // So if we are rendering sceneCells (which start from image_urls[1]),
            // the 'index' here is from the map((url, index) => ...).
            // Let's trace the map below.
            // sceneCells = data.image_urls.slice(1).map((url, index) => ...)
            // So if user clicks the first scene cell:
            // index (in map) = 0.
            // The actual index in image_urls is 1.
            // The 'sceneIndex' we want to send to API is 1.
            // So we send (index + 1).

            await onRegenerate(index + 1);
            alert("Image regenerated successfully!");
        } catch (error) {
            alert("Failed to regenerate image. See console for details.");
        } finally {
            setRegeneratingScene(null);
        }
    };

    if (!images.length) return null; // Original line, assuming status check is not needed here

    // Logic:
    // Image 0 -> Base Image (Header) -> No Narration
    // Image 1..40 -> Scenes -> Narration 0..39

    const baseImage = images[0];
    const sceneImages = images.slice(1);

    return (
        <div className="space-y-16 animate-in fade-in duration-1000 pb-20">

            {/* Header / Base Image Section */}
            <section className="relative group rounded-3xl overflow-hidden shadow-2xl border border-white/10 ring-1 ring-white/5">
                <div className="absolute inset-0 bg-gradient-to-t from-background via-transparent to-transparent z-10 opacity-90" />
                <div className="absolute top-4 right-4 z-20 bg-black/50 backdrop-blur-md px-3 py-1 rounded-full text-xs font-mono text-white/70 border border-white/10">
                    CONCEPT ART
                </div>
                <img
                    src={baseImage}
                    alt="Main Character Concept"
                    className="w-full h-[500px] md:h-[700px] object-cover object-top transition-transform duration-1000 ease-in-out group-hover:scale-105"
                />
                <div className="absolute bottom-0 left-0 right-0 p-8 md:p-12 z-20 space-y-4">
                    <h2 className="text-4xl md:text-6xl font-black text-white drop-shadow-[0_4px_4px_rgba(0,0,0,0.5)] tracking-tight">
                        Visual Bible
                    </h2>
                    <p className="text-white/80 text-lg md:text-xl max-w-2xl font-light leading-relaxed drop-shadow-md">
                        The foundational character design and visual style for your story.
                    </p>
                </div>
            </section>

            {/* Scenes Grid */}
            <section className="space-y-8">
                <div className="flex items-center justify-between border-b border-white/10 pb-4">
                    <h3 className="text-2xl font-bold text-white flex items-center gap-2">
                        <Film className="w-6 h-6 text-purple-400" />
                        Storyboard Scenes
                        <span className="text-muted-foreground font-normal text-lg ml-2">({sceneImages.length} frames)</span>
                    </h3>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-2 gap-8 md:gap-12">
                    {sceneImages.map((imgUrl, index) => {
                        // Safe access to narration from LOCAL STATE
                        const narrationText = localNarrations[index] || "";

                        return (
                            <article key={index} className="flex flex-col gap-4 group">
                                {/* Image Frame */}
                                <div className="aspect-video bg-card rounded-2xl overflow-hidden border border-white/10 shadow-lg relative ring-1 ring-white/5 group-hover:ring-purple-500/50 transition-all duration-500">
                                    {/* Scene Number Badge */}
                                    <div className="absolute top-2 left-2 bg-black/60 backdrop-blur-md px-2 py-1 rounded-md border border-white/10 z-10">
                                        <span className="text-xs font-medium text-white">SCENE {index + 1}</span>
                                    </div>

                                    {/* Regenerate Button */}
                                    <button
                                        onClick={(e) => handleRegenerateClick(index, e)}
                                        disabled={regeneratingScene === index}
                                        className="absolute top-2 right-2 bg-black/60 hover:bg-purple-600/80 backdrop-blur-md p-1.5 rounded-md border border-white/10 text-white transition-all z-10 group"
                                        title="Regenerate this specific scene"
                                    >
                                        <RotateCw
                                            className={`w-4 h-4 ${regeneratingScene === index ? 'animate-spin text-purple-200' : 'group-hover:text-white'}`}
                                        />
                                    </button>

                                    <div className="aspect-video w-full bg-gray-900 relative group overflow-hidden cursor-pointer" onClick={() => setOpenImage(imgUrl)}>
                                        <img
                                            src={imgUrl}
                                            alt={`Scene ${index + 1}`}
                                            className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
                                            loading="lazy"
                                        />
                                        <div className="absolute inset-0 bg-black/0 group-hover:bg-black/20 transition-colors duration-300" />
                                    </div>
                                </div>

                                {/* Script / Narration (Editable) */}
                                <div className="px-1 relative group/edit">
                                    <div className="absolute top-2 right-2 opacity-0 group-hover/edit:opacity-100 transition-opacity pointer-events-none">
                                        <Edit2 className="w-4 h-4 text-white/50" />
                                    </div>
                                    <textarea
                                        value={narrationText}
                                        onChange={(e) => handleNarrationChange(index, e.target.value)}
                                        className="w-full bg-transparent text-gray-300 leading-relaxed font-serif text-lg border border-transparent hover:border-white/10 focus:border-purple-500/50 rounded-lg p-2 focus:outline-none focus:bg-white/5 transition-all resize-none h-[120px]"
                                        placeholder="Enter narration for this scene..."
                                    />
                                </div>
                            </article>
                        );
                    })}
                </div>
            </section>

            {/* Final Video Generation Section */}
            <section className="relative rounded-3xl overflow-hidden bg-gradient-to-br from-gray-900 to-black border border-white/10 p-8 md:p-12 text-center space-y-8 shadow-2xl">
                <div className="absolute inset-0 bg-[url('https://grainy-gradients.vercel.app/noise.svg')] opacity-20"></div>
                <div className="relative z-10 flex flex-col items-center justify-center space-y-6">

                    <div className="w-16 h-16 rounded-full bg-purple-600/20 flex items-center justify-center mb-2 border border-purple-500/30">
                        <Video className="w-8 h-8 text-purple-400" />
                    </div>

                    <h3 className="text-3xl md:text-4xl font-bold text-white tracking-tight">
                        Ready to Animate?
                    </h3>
                    <p className="text-gray-400 max-w-xl mx-auto text-lg">
                        Transform your storyboard into a cinematic video with AI-generated narration, motion, and stitching.
                    </p>

                    {videoStatus === 'READY' && videoUrl ? (
                        <div className="w-full max-w-4xl mx-auto space-y-6 animate-in fade-in zoom-in duration-500">
                            <div className="aspect-video w-full bg-black rounded-2xl overflow-hidden border border-white/20 shadow-[0_0_50px_rgba(147,51,234,0.3)] relative group">
                                <video
                                    src={videoUrl}
                                    controls
                                    className="w-full h-full object-contain"
                                    poster={baseImage}
                                />
                            </div>
                            <div className="flex justify-center gap-4">
                                <a
                                    href={videoUrl}
                                    download="final-storyboard-video.mp4"
                                    target="_blank"
                                    rel="noreferrer"
                                    className="flex items-center gap-2 px-8 py-4 bg-green-600 hover:bg-green-500 text-white rounded-xl font-bold transition-all shadow-[0_0_20px_rgba(22,163,74,0.4)] hover:scale-105"
                                >
                                    <Download className="w-5 h-5" />
                                    Download Final Video
                                </a>
                            </div>
                        </div>
                    ) : (
                        <button
                            onClick={onGenerateVideo}
                            disabled={videoStatus === 'GENERATING'}
                            className={`group relative px-8 py-4 rounded-xl font-bold text-lg transition-all duration-300 ${videoStatus === 'GENERATING'
                                    ? 'bg-white/10 text-white/50 cursor-not-allowed'
                                    : 'bg-white text-black hover:bg-purple-50 hover:scale-105 hover:shadow-[0_0_30px_rgba(255,255,255,0.3)]'
                                }`}
                        >
                            {videoStatus === 'GENERATING' ? (
                                <div className="flex items-center gap-3">
                                    <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                                    <span>Generating Video (This may take 5-10 mins)...</span>
                                </div>
                            ) : (
                                <div className="flex items-center gap-3">
                                    <PlayCircle className="w-6 h-6 group-hover:text-purple-600 transition-colors" />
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

            {/* Actions */}
            <div className="flex justify-center pt-12 border-t border-white/5">
                <div className="flex gap-4">
                    <button
                        onClick={handleSave}
                        disabled={!hasChanges || isSaving}
                        className={`flex items-center gap-2 px-6 py-3 rounded-xl font-medium transition-all duration-300 ${hasChanges
                            ? 'bg-green-600 hover:bg-green-500 text-white shadow-[0_0_15px_rgba(22,163,74,0.5)]'
                            : saveSuccess
                                ? 'bg-green-600/20 text-green-400 border border-green-500/20'
                                : 'bg-white/5 text-white/30 cursor-not-allowed border border-white/5'
                            }`}
                    >
                        {isSaving ? (
                            <>Loading...</>
                        ) : saveSuccess ? (
                            <>
                                <CheckCircle2 className="w-4 h-4" />
                                Saved!
                            </>
                        ) : (
                            <>
                                <Save className="w-4 h-4" />
                                Save Updates
                            </>
                        )}
                    </button>

                    <button
                        onClick={() => window.print()}
                        className="flex items-center gap-2 px-6 py-3 bg-white/5 hover:bg-white/10 text-white rounded-xl font-medium transition-colors border border-white/10"
                    >
                        <Download className="w-4 h-4" />
                        PDF
                    </button>
                </div>
            </div>
        </div>
    );
};
