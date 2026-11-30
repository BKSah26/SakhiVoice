import React from 'react';
import { Mic, Check, Radio } from 'lucide-react';

interface BigMicButtonProps {
  isListening: boolean;
  onToggle: () => void;
  label: string;
  subLabel?: string;
  statusText?: string;
  speakText?: string;
  listeningText?: string;
}

export const BigMicButton: React.FC<BigMicButtonProps> = ({
  isListening,
  onToggle,
  label,
  subLabel,
  statusText,
  speakText = 'Speak',
  listeningText = 'Listening...',
}) => {
  return (
    <div className="flex flex-col items-center justify-center py-4 w-full select-none">
      <div className="relative flex items-center justify-center">
        {/* Animated pulse rings when active */}
        {isListening && (
          <>
            <div className="absolute w-36 h-36 rounded-full bg-purple-400 opacity-40 animate-ping pointer-events-none" />
            <div className="absolute w-44 h-44 rounded-full bg-pink-300 opacity-25 animate-pulse pointer-events-none" />
          </>
        )}

        <button
          onClick={onToggle}
          aria-label={isListening ? 'Stop recording visit' : 'Start recording visit'}
          className={`relative z-10 w-28 h-28 rounded-full flex flex-col items-center justify-center shadow-xl active:scale-95 transition-all duration-300 border-4 ${
            isListening
              ? 'bg-gradient-to-tr from-rose-600 to-pink-500 border-white text-white shadow-rose-300 ring-4 ring-rose-300'
              : 'bg-gradient-to-tr from-purple-700 to-indigo-600 border-purple-200 text-white shadow-purple-300 hover:shadow-2xl hover:scale-105'
          }`}
        >
          {isListening ? (
            <div className="flex flex-col items-center">
              <Check className="w-10 h-10 animate-bounce stroke-[2.5]" />
              <span className="text-xs font-black uppercase tracking-wider mt-0.5">Done</span>
            </div>
          ) : (
            <div className="flex flex-col items-center">
              <Mic className="w-11 h-11 stroke-[2.5]" />
              <span className="text-[11px] font-black uppercase tracking-wider mt-0.5">{speakText}</span>
            </div>
          )}
        </button>
      </div>

      {/* Waveform indicator when listening */}
      {isListening ? (
        <div className="mt-3 flex items-center gap-1.5 px-4 py-1.5 bg-rose-50 border border-rose-200 rounded-full animate-pulse">
          <Radio className="w-4 h-4 text-rose-600 animate-spin" />
          <span className="text-sm font-bold text-rose-700">{listeningText}</span>
          <div className="flex items-center gap-1 h-3 ml-1">
            <span className="w-1 h-3 bg-rose-500 rounded-full animate-bounce [animation-delay:-0.3s]"></span>
            <span className="w-1 h-4 bg-rose-600 rounded-full animate-bounce [animation-delay:-0.15s]"></span>
            <span className="w-1 h-2 bg-rose-400 rounded-full animate-bounce"></span>
          </div>
        </div>
      ) : (
        <div className="mt-2 text-center">
          <p className="text-lg font-extrabold text-slate-800">{label}</p>
          {subLabel && <p className="text-xs text-slate-500 font-medium">{subLabel}</p>}
        </div>
      )}

      {statusText && (
        <p className="mt-1 text-xs text-purple-700 font-medium bg-purple-50 px-3 py-1 rounded-md">
          {statusText}
        </p>
      )}
    </div>
  );
};
