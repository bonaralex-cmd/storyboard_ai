import React, { useState } from 'react';
import { Send, Loader2, Sparkles, Search } from 'lucide-react';

export const PromptInput = ({ onGenerate, onSearch, isLoading }) => {
    const [prompt, setPrompt] = useState('');
    const [mode, setMode] = useState('create'); // 'create' | 'search'

    const handleSubmit = (e) => {
        e.preventDefault();
        if (prompt.trim() && !isLoading) {
            if (mode === 'create') {
                onGenerate(prompt);
            } else {
                onSearch(prompt);
            }
        }
    };

    return (
        <div className="w-full max-w-4xl mx-auto space-y-6">
            {/* Mode Toggle */}
            <div className="flex justify-center gap-4">
                <button
                    onClick={() => setMode('create')}
                    className={`px-6 py-2 rounded-full transition-all duration-300 font-medium ${mode === 'create'
                            ? 'bg-blue-600 text-white shadow-[0_0_15px_rgba(37,99,235,0.5)]'
                            : 'bg-white/5 text-white/50 hover:bg-white/10'
                        }`}
                >
                    Create New
                </button>
                <button
                    onClick={() => setMode('search')}
                    className={`px-6 py-2 rounded-full transition-all duration-300 font-medium ${mode === 'search'
                            ? 'bg-purple-600 text-white shadow-[0_0_15px_rgba(147,51,234,0.5)]'
                            : 'bg-white/5 text-white/50 hover:bg-white/10'
                        }`}
                >
                    Search Job ID
                </button>
            </div>

            <form onSubmit={handleSubmit} className="w-full relative group">
                {/* Glowing Border Effect */}
                <div className={`absolute -inset-0.5 bg-gradient-to-r ${mode === 'create' ? 'from-blue-500 to-purple-600' : 'from-purple-500 to-pink-600'} rounded-2xl opacity-20 group-hover:opacity-40 transition duration-500 blur-sm`}></div>

                <div className="relative flex flex-col md:flex-row gap-4 bg-card/80 backdrop-blur-xl p-6 rounded-2xl border border-white/10 shadow-2xl">
                    <div className="flex-1 relative">
                        <Sparkles className={`absolute left-4 top-4 w-5 h-5 ${mode === 'create' ? 'text-purple-400' : 'text-pink-400'} pointer-events-none`} />
                        {mode === 'create' ? (
                            <textarea
                                value={prompt}
                                onChange={(e) => setPrompt(e.target.value)}
                                placeholder="Describe your story idea here... (e.g., A cyberpunk detective investigating a neon-lit alleyway in 2077, uncovering a conspiracy)"
                                className="w-full bg-white/5 border border-white/10 rounded-xl pl-12 pr-4 py-4 text-lg placeholder:text-muted-foreground/50 text-white resize-none focus:ring-2 focus:ring-purple-500/50 focus:border-purple-500/50 focus:outline-none min-h-[100px] transition-all"
                                disabled={isLoading}
                            />
                        ) : (
                            <input
                                type="text"
                                value={prompt}
                                onChange={(e) => setPrompt(e.target.value)}
                                placeholder="Enter existing Job ID (e.g. 174000...)"
                                className="w-full bg-white/5 border border-white/10 rounded-xl pl-12 pr-4 py-8 text-lg placeholder:text-muted-foreground/50 text-white focus:ring-2 focus:ring-pink-500/50 focus:border-pink-500/50 focus:outline-none transition-all"
                                disabled={isLoading}
                            />
                        )}
                    </div>

                    <button
                        type="submit"
                        disabled={isLoading || !prompt.trim()}
                        className={`self-end md:self-center h-[100px] w-full md:w-auto bg-gradient-to-br ${mode === 'create' ? 'from-blue-600 to-purple-600' : 'from-purple-600 to-pink-600'} text-white hover:brightness-110 px-8 rounded-xl font-bold flex flex-col items-center justify-center gap-2 transition-all disabled:opacity-50 disabled:cursor-not-allowed shadow-lg hover:shadow-blue-500/25 active:scale-95 min-w-[120px]`}
                    >
                        {isLoading ? (
                            <>
                                <Loader2 className="w-6 h-6 animate-spin" />
                                <span className="text-sm">{mode === 'create' ? 'Creating...' : 'Searching...'}</span>
                            </>
                        ) : (
                            <>
                                {mode === 'create' ? <Send className="w-6 h-6" /> : <Search className="w-6 h-6" />}
                                <span className="text-sm">{mode === 'create' ? 'Generate' : 'Search'}</span>
                            </>
                        )}
                    </button>
                </div>
            </form>
        </div>
    );
};
