import React from 'react';
import { SparklesIcon } from './icons';

interface ExamplePromptsProps {
  prompts: string[];
  onPromptClick: (prompt: string) => void;
}

const ExamplePrompts: React.FC<ExamplePromptsProps> = ({ prompts, onPromptClick }) => {
  return (
    <div className="flex flex-col items-center justify-center h-full animate-fade-in">
        <div className="text-center p-8 max-w-2xl mx-auto">
            <div className="inline-block p-4 bg-gray-100 rounded-full mb-4">
                <SparklesIcon className="h-8 w-8 text-black" />
            </div>
            <h2 className="text-3xl font-bold text-black mb-4">Start Exploring AI</h2>
            <p className="text-gray-600 mb-8">
                Don't know where to begin? Try one of these prompts to get started.
            </p>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {prompts.map((prompt, index) => (
                    <button
                        key={index}
                        onClick={() => onPromptClick(prompt)}
                        className="p-4 bg-white/80 backdrop-blur-sm border border-gray-200 rounded-lg text-left hover:bg-gray-100 transition-colors focus:outline-none focus:ring-2 focus:ring-black"
                    >
                        <p className="font-semibold text-black">{prompt}</p>
                    </button>
                ))}
            </div>
        </div>
    </div>
  );
};

export default ExamplePrompts;