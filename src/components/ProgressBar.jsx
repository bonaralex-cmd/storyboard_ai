import React from 'react';
import { Loader2 } from 'lucide-react';

export const ProgressBar = ({ progress, text }) => {
    return (
        <div className="w-full space-y-4 animate-in fade-in slide-in-from-bottom-4 duration-700">
            <div className="flex justify-between items-center text-sm font-medium text-muted-foreground">
                <span className="flex items-center gap-2">
                    <Loader2 className="w-4 h-4 animate-spin text-blue-400" />
                    <span className="text-blue-100">{text}</span>
                </span>
                <span className="text-white font-mono">{progress}%</span>
            </div>

            {/* Progress Track */}
            <div className="h-4 w-full bg-white/5 rounded-full overflow-hidden border border-white/10 backdrop-blur-sm">
                {/* Progress Fill */}
                <div
                    className="h-full bg-gradient-to-r from-blue-500 via-purple-500 to-pink-500 transition-all duration-1000 ease-out rounded-full shadow-[0_0_15px_rgba(168,85,247,0.5)] relative"
                    style={{ width: `${progress}%` }}
                >
                    {/* Shimmer Effect */}
                    <div className="absolute inset-0 bg-white/20 w-full animate-[shimmer_2s_infinite] skew-x-12 translate-x-[-150%]"></div>
                </div>
            </div>

            <p className="text-xs text-center text-muted-foreground/60 italic animate-pulse">
                Generating high-quality assets... this usually takes 3-5 minutes. Please do not close this tab.
            </p>
        </div>
    );
};
