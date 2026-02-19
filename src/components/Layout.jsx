import React from 'react';

/**
 * Main Layout Container
 */
export const Layout = ({ children }) => {
    return (
        <div className="min-h-screen bg-background text-foreground font-sans p-6 md:p-12 relative overflow-hidden">
            {/* Background Gradients */}
            <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[1000px] h-[600px] bg-blue-500/10 rounded-full blur-3xl pointer-events-none" />
            <div className="absolute bottom-0 right-0 w-[800px] h-[600px] bg-purple-500/10 rounded-full blur-3xl pointer-events-none" />

            <div className="relative max-w-5xl mx-auto space-y-12 z-10">
                <header className="flex flex-col items-center justify-center space-y-6 text-center py-8">
                    <h1 className="text-5xl md:text-7xl font-extrabold tracking-tighter bg-gradient-to-r from-blue-400 via-purple-500 to-pink-500 bg-clip-text text-transparent drop-shadow-sm">
                        Storyboard AI
                    </h1>
                    <p className="text-muted-foreground text-lg md:text-xl max-w-2xl font-light leading-relaxed">
                        Transform your ideas into a professional Korean Manhwa-style storyboard in minutes.
                    </p>
                </header>
                <main className="w-full space-y-8 pb-20">
                    {children}
                </main>
            </div>
        </div>
    );
};
