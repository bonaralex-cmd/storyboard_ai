import React from 'react';

export const LoadingPage = ({ progress, statusText }) => {
    return (
        <div className="relative flex min-h-screen w-full flex-col items-center justify-center overflow-hidden bg-background-light dark:bg-background-dark text-white">
            {/* Background Elements */}
            <div className="absolute inset-0 pointer-events-none" style={{
                backgroundImage: 'radial-gradient(circle at 1px 1px, rgba(37, 123, 244, 0.1) 1px, transparent 0)',
                backgroundSize: '30px 30px'
            }}></div>
            <div className="absolute inset-0 bg-gradient-to-b from-background-dark/50 via-transparent to-background-dark/80 pointer-events-none"></div>

            {/* Abstract Tech Elements */}
            <div className="absolute top-10 left-10 opacity-20 hidden lg:block">
                <div className="flex flex-col gap-2">
                    <div className="h-1 w-24 bg-primary/40 rounded-full"></div>
                    <div className="h-1 w-16 bg-secondary/30 rounded-full"></div>
                    <div className="h-1 w-32 bg-primary/20 rounded-full"></div>
                </div>
            </div>

            <div className="absolute bottom-10 right-10 opacity-20 hidden lg:block text-right">
                <p className="text-[10px] font-mono tracking-widest text-primary uppercase">System Status: Processing</p>
                <p className="text-[10px] font-mono tracking-widest text-primary/60 uppercase">Node: AI-RENDER-04</p>
            </div>

            {/* Main Content Container */}
            <div className="relative z-20 flex flex-col items-center w-full max-w-2xl px-6">

                {/* Logo Section */}
                <div className="mb-16 flex flex-col items-center gap-4">
                    <div className="size-12 text-secondary flex items-center justify-center bg-secondary/10 rounded-xl">
                        <span className="material-symbols-outlined text-3xl">auto_awesome_motion</span>
                    </div>
                    <h2 className="text-white text-xl font-bold tracking-[0.2em] uppercase">MG x Korean AI Storyboard</h2>
                </div>

                {/* Loading Centerpiece */}
                <div className="w-full flex flex-col gap-8">
                    <div className="flex justify-between items-end">
                        <div className="flex flex-col gap-1">
                            <h1 className="text-white text-2xl lg:text-3xl font-bold leading-tight">Building your narrative...</h1>
                            <p className="text-primary/80 text-sm font-medium tracking-wide uppercase flex items-center gap-2">
                                <span className="material-symbols-outlined text-[16px] animate-spin">sync</span>
                                {statusText || "Synthesizing visual logic"}
                            </p>
                        </div>
                        <div className="text-right">
                            <span className="text-white text-4xl font-light tabular-nums">
                                {Math.round(progress)}<span className="text-secondary text-xl ml-1">%</span>
                            </span>
                        </div>
                    </div>

                    {/* Progress Bar Component */}
                    <div className="relative w-full h-1.5 bg-primary/10 rounded-full overflow-hidden">
                        <div
                            className="absolute top-0 left-0 h-full bg-gradient-to-r from-primary to-secondary shadow-[0_0_20px_rgba(37,123,244,0.4)] rounded-full transition-all duration-1000 ease-out"
                            style={{ width: `${progress}%` }}
                        ></div>
                        {/* Animated light streak */}
                        <div
                            className="absolute top-0 left-0 h-full w-24 bg-gradient-to-r from-transparent via-white/40 to-transparent skew-x-12 blur-sm animate-[shimmer_2s_infinite]"
                            style={{ left: `${progress}%` }}
                        ></div>
                    </div>

                    {/* Technical Micro-steps - Visualizing Progress Stages */}
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-4">
                        {/* Step 1: Base Image */}
                        <div className={`border rounded-lg p-4 flex items-center gap-3 transition-all duration-500 ${progress >= 20 ? 'bg-white/5 border-white/10' : 'opacity-40 border-transparent'}`}>
                            <div className={`size-8 rounded-full flex items-center justify-center ${progress >= 20 ? 'bg-primary/20 text-primary' : 'bg-white/10 text-white/40'}`}>
                                <span className="material-symbols-outlined text-[18px]">image_aspect_ratio</span>
                            </div>
                            <div className="flex flex-col">
                                <span className={`text-[10px] uppercase font-bold tracking-wider ${progress >= 20 ? 'text-primary/80' : 'text-white/40'}`}>Base Image & Plot</span>
                                <span className="text-xs text-white/80">{progress >= 40 ? 'Completed' : progress >= 20 ? 'Processing...' : 'Pending'}</span>
                            </div>
                        </div>

                        {/* Step 2: Narration */}
                        <div className={`border rounded-lg p-4 flex items-center gap-3 transition-all duration-500 ${progress >= 60 ? 'bg-white/5 border-white/10' : 'opacity-40 border-transparent'}`}>
                            <div className={`size-8 rounded-full flex items-center justify-center ${progress >= 60 ? 'bg-primary/20 text-primary' : 'bg-white/10 text-white/40'}`}>
                                <span className="material-symbols-outlined text-[18px]">mic</span>
                            </div>
                            <div className="flex flex-col">
                                <span className={`text-[10px] uppercase font-bold tracking-wider ${progress >= 60 ? 'text-primary/80' : 'text-white/40'}`}>Generating Narration</span>
                                <span className="text-xs text-white/80">{progress >= 70 ? 'Completed' : progress >= 60 ? 'Processing...' : 'Pending'}</span>
                            </div>
                        </div>

                        {/* Step 3: Prompts */}
                        <div className={`border rounded-lg p-4 flex items-center gap-3 transition-all duration-500 ${progress >= 80 ? 'bg-white/5 border-white/10' : 'opacity-40 border-transparent'}`}>
                            <div className={`size-8 rounded-full flex items-center justify-center ${progress >= 80 ? 'bg-secondary/20 text-secondary' : 'bg-white/10 text-white/40'}`}>
                                <span className="material-symbols-outlined text-[18px]">assignment</span>
                            </div>
                            <div className="flex flex-col">
                                <span className={`text-[10px] uppercase font-bold tracking-wider ${progress >= 80 ? 'text-secondary/80' : 'text-white/40'}`}>Visual Prompts</span>
                                <span className="text-xs text-white/80">{progress >= 90 ? 'Completed' : progress >= 80 ? 'Processing...' : 'Pending'}</span>
                            </div>
                        </div>

                        {/* Step 4: Finalizing */}
                        <div className={`border rounded-lg p-4 flex items-center gap-3 transition-all duration-500 ${progress >= 90 ? 'bg-white/5 border-white/10' : 'opacity-40 border-transparent'}`}>
                            <div className={`size-8 rounded-full flex items-center justify-center ${progress >= 90 ? 'bg-white/10 text-white' : 'bg-white/5 text-white/40'}`}>
                                <span className="material-symbols-outlined text-[18px]">burst_mode</span>
                            </div>
                            <div className="flex flex-col">
                                <span className={`text-[10px] uppercase font-bold tracking-wider ${progress >= 90 ? 'text-white' : 'text-white/40'}`}>Finalizing Scenes</span>
                                <span className="text-xs text-white/80">{progress >= 100 ? 'Completed' : progress >= 90 ? 'Finalizing...' : 'Pending'}</span>
                            </div>
                        </div>
                    </div>
                </div>

                {/* Footer Meta */}
                <div className="mt-24 text-center">
                    <p className="text-white/40 text-xs font-normal max-w-xs mx-auto leading-relaxed">
                        AI is analyzing your script and character prompts to create a high-fidelity visual narrative.
                    </p>
                </div>
            </div>
        </div>
    );
};
