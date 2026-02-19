import React, { useState } from 'react';
import { Search } from 'lucide-react';

export const HomePage = ({ onGenerate, onSearch, isLoading }) => {
    const [prompt, setPrompt] = useState('');
    const [mode, setMode] = useState('generate');

    const handleSubmit = (e) => {
        e.preventDefault();
        if (prompt.trim()) {
            if (mode === 'search') {
                onSearch(prompt.trim());
            } else {
                onGenerate(prompt.trim());
            }
        }
    };

    const handleKeyDown = (e) => {
        if (e.key === 'Enter' && !e.shiftKey) {
            e.preventDefault();
            handleSubmit(e);
        }
    };

    return (
        <div className="relative flex min-h-screen flex-col overflow-x-hidden">
            {/* Background Decoration */}
            <div className="fixed inset-0 z-[-1] bg-background-light dark:bg-background-dark">
                <div className="absolute inset-0" style={{
                    backgroundImage: 'linear-gradient(rgba(37, 123, 244, 0.05) 1px, transparent 1px), linear-gradient(90deg, rgba(37, 123, 244, 0.05) 1px, transparent 1px)',
                    backgroundSize: '50px 50px'
                }}></div>
            </div>
            <div className="fixed top-[-10%] left-[-10%] w-[40%] h-[40%] bg-primary/10 rounded-full blur-[120px]"></div>
            <div className="fixed bottom-[-10%] right-[-10%] w-[40%] h-[40%] bg-primary/5 rounded-full blur-[120px]"></div>

            {/* Navigation Bar */}
            <header className="fixed top-0 w-full z-50 px-6 py-4 md:px-12">
                <nav className="mx-auto max-w-7xl flex items-center justify-between backdrop-blur-xl bg-white/5 border border-white/10 px-6 py-3 rounded-xl">
                    <div className="flex items-center gap-3 group cursor-pointer">
                        <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary/10 text-primary border border-primary/20 group-hover:bg-primary group-hover:text-black transition-colors">
                            <span className="material-symbols-outlined text-2xl">movie_edit</span>
                        </div>
                        <span className="text-xl font-bold tracking-tight text-white">
                            MG x Korean <span className="text-primary">AI Storyboard</span>
                        </span>
                    </div>
                    <div className="hidden md:flex items-center gap-10">
                        <a href="#" className="text-sm font-medium text-white/70 hover:text-primary transition-colors">Home</a>
                    </div>
                    <div className="flex items-center gap-4">
                        <div className="h-10 w-10 rounded-full border border-white/10 p-0.5 bg-white/5">
                            <img
                                className="h-full w-full rounded-full object-cover"
                                src="https://lh3.googleusercontent.com/aida-public/AB6AXuA8NnpnRqqa5vXXY21e8Gx1--r3aAGTikbmPDVj3JDpHkOO_1bELHdpbUnkOiA7osz_nfw9hi6xKky2jOeiWPgGxCAuFdLRJ6DPEzXz2FlF4bJB2raaqJiwCtSuV50n3x3yRArHxasuzNzpW-4E-rVLXJ6RtgKFqPwwXEst5vNEE_RftrNKy0tyzBKNmuraEvwrsZZfapGIfG3MrWnUYbGIyqSyguxj5-MEfHoK2u_FAQy9nbEi9JVrQVcY-Vp_SksB8dIN7O-fAA"
                                alt="User"
                            />
                        </div>
                    </div>
                </nav>
            </header>

            {/* Main Hero Content */}
            <main className="flex-1 flex flex-col items-center justify-center px-6 pt-32 pb-48 text-center max-w-5xl mx-auto">
                <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-primary/10 border border-primary/20 text-primary text-xs font-bold uppercase tracking-widest mb-8">
                    <span className="relative flex h-2 w-2">
                        <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-primary opacity-75"></span>
                        <span className="relative inline-flex rounded-full h-2 w-2 bg-primary"></span>
                    </span>
                    Next-Gen Generative AI
                </div>

                <h1 className="text-5xl md:text-7xl lg:text-8xl font-black tracking-tighter text-white mb-6 leading-[1.1]">
                    MG x Korean <br />
                    <span className="text-transparent bg-clip-text bg-gradient-to-r from-primary to-secondary">AI Storyboard</span>
                </h1>

                <p className="text-lg md:text-xl text-white/50 max-w-2xl font-light leading-relaxed mb-12">
                    Turn your script into cinematic visuals in seconds. From concept to frame, powered by advanced generative intelligence.
                </p>

                {/* Feature Badges */}
                <div className="flex flex-wrap justify-center gap-4 text-xs font-medium text-white/40">
                    <div className="flex items-center gap-2 px-4 py-2 rounded-lg border border-white/5 bg-white/5">
                        <span className="material-symbols-outlined text-sm text-primary">auto_awesome</span>
                        Real-time Generation
                    </div>
                    <div className="flex items-center gap-2 px-4 py-2 rounded-lg border border-white/5 bg-white/5">
                        <span className="material-symbols-outlined text-sm text-primary">grid_view</span>
                        Multi-frame Output
                    </div>
                    <div className="flex items-center gap-2 px-4 py-2 rounded-lg border border-white/5 bg-white/5">
                        <span className="material-symbols-outlined text-sm text-primary">palette</span>
                        Cinematic Styles
                    </div>
                </div>
            </main>

            {/* Futuristic Chat Input Section */}
            <div className="fixed bottom-32 md:bottom-24 left-0 w-full px-6 md:px-12 z-40 pointer-events-none">
                <div className="max-w-4xl mx-auto pointer-events-auto">
                    {/* Toggle Mode Button */}
                    <div className="flex justify-center mb-6">
                        <div className="bg-black/40 backdrop-blur-md border border-white/10 rounded-full p-1 flex">
                            <button
                                onClick={() => setMode('generate')}
                                className={`px-4 py-1.5 rounded-full text-xs font-bold uppercase tracking-wider transition-all ${mode === 'generate' ? 'bg-primary text-white shadow-lg' : 'text-white/40 hover:text-white'}`}
                            >
                                Generate
                            </button>
                            <button
                                onClick={() => setMode('search')}
                                className={`px-4 py-1.5 rounded-full text-xs font-bold uppercase tracking-wider transition-all ${mode === 'search' ? 'bg-secondary text-black shadow-lg' : 'text-white/40 hover:text-white'}`}
                            >
                                Search Job ID
                            </button>
                        </div>
                    </div>

                    <div className={`backdrop-blur-xl bg-white/5 border border-white/10 rounded-2xl p-2 transition-all focus-within:border-primary/40 focus-within:shadow-[0_0_20px_rgba(37,123,244,0.15)] ${isLoading ? 'opacity-50 pointer-events-none' : ''}`}>
                        <div className="relative flex items-center">
                            <div className="absolute left-4 text-white/30">
                                <span className="material-symbols-outlined">{mode === 'generate' ? 'prompt_suggestion' : 'search'}</span>
                            </div>
                            <input
                                value={prompt}
                                onChange={(e) => setPrompt(e.target.value)}
                                onKeyDown={handleKeyDown}
                                disabled={isLoading}
                                className="w-full bg-transparent border-none focus:ring-0 py-5 pl-14 pr-32 text-white placeholder:text-white/20 text-lg outline-none"
                                placeholder={mode === 'generate' ? "Describe your scene or paste your script here..." : "Enter Job ID to track status..."}
                                type="text"
                            />
                            <div className="absolute right-2">
                                <button
                                    onClick={handleSubmit}
                                    disabled={isLoading || !prompt.trim()}
                                    className={`flex items-center gap-2 font-bold py-3 px-6 rounded-xl hover:brightness-110 transition-all active:scale-95 text-white cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed ${mode === 'generate' ? 'bg-secondary' : 'bg-primary'}`}
                                >
                                    <span>{isLoading ? 'Processing...' : mode === 'generate' ? 'Generate' : 'Search'}</span>
                                    <span className="material-symbols-outlined text-xl">{mode === 'generate' ? 'bolt' : 'arrow_forward'}</span>
                                </button>
                            </div>
                        </div>
                    </div>

                    {mode === 'generate' && (
                        <div className="mt-4 flex justify-between px-2">
                            <div className="flex gap-4">
                                <button className="text-[10px] uppercase tracking-widest text-white/30 hover:text-primary transition-colors">Aspect Ratio: 16:9</button>
                                <button className="text-[10px] uppercase tracking-widest text-white/30 hover:text-primary transition-colors">Style: Cyberpunk</button>
                                <button className="text-[10px] uppercase tracking-widest text-white/30 hover:text-primary transition-colors">Frames: 4</button>
                            </div>
                            <div className="text-[10px] uppercase tracking-widest text-white/20">
                                Shift + Enter to add new line
                            </div>
                        </div>
                    )}
                </div>
            </div>

            {/* Footer */}
            <footer className="border-t border-white/5 bg-background-dark py-6 px-6 relative z-50 mt-auto">
                <div className="max-w-7xl mx-auto flex flex-col md:flex-row justify-between items-center gap-4">
                    <div className="flex flex-col items-center md:items-start gap-2">
                        <div className="flex items-center gap-3">
                            <span className="font-bold text-white text-sm">MG x Korean AI Storyboard</span>
                        </div>
                        <p className="text-white/30 text-[10px] text-center md:text-left">© 2024 AI Storyboard Platform. All rights reserved.</p>
                    </div>
                </div>
            </footer>
        </div>
    );
};
