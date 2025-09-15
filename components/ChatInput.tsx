import React, { useState, useRef, useEffect, KeyboardEvent } from 'react';
import { SendIcon, MicrophoneIcon } from './icons';

// Fix: Add types for SpeechRecognition API to avoid TypeScript errors. These types may not be
// available by default in all TypeScript configurations. Using `any` for event types to
// match the implicit typing in the rest of the component.
interface SpeechRecognition {
  continuous: boolean;
  interimResults: boolean;
  lang: string;
  start: () => void;
  stop: () => void;
  onstart: () => void;
  onend: () => void;
  onerror: (event: any) => void;
  onresult: (event: any) => void;
}

// Define SpeechRecognition types for browsers that support it.
interface CustomWindow extends Window {
  SpeechRecognition: { new(): SpeechRecognition };
  webkitSpeechRecognition: { new(): SpeechRecognition };
}
declare const window: CustomWindow;

interface ChatInputProps {
  onSendMessage: (message: string) => void;
  isLoading: boolean;
}

const ChatInput: React.FC<ChatInputProps> = ({ onSendMessage, isLoading }) => {
  const [text, setText] = useState('');
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const [isRecording, setIsRecording] = useState(false);
  const recognitionRef = useRef<SpeechRecognition | null>(null);
  const [isSpeechSupported, setIsSpeechSupported] = useState(false);

  useEffect(() => {
    const SpeechRecognitionAPI = window.SpeechRecognition || window.webkitSpeechRecognition;

    if (SpeechRecognitionAPI) {
      setIsSpeechSupported(true);
      const recognition = new SpeechRecognitionAPI();
      recognition.continuous = true;
      recognition.interimResults = true;
      recognition.lang = 'en-US';

      recognition.onstart = () => setIsRecording(true);
      recognition.onend = () => setIsRecording(false);
      recognition.onerror = (event) => {
        console.error('Speech recognition error:', event.error);
        if (event.error === 'not-allowed') {
          alert('Microphone access was denied. Please allow microphone access in your browser settings to use this feature.');
        }
        setIsRecording(false);
      };

      recognition.onresult = (event) => {
        const transcript = Array.from(event.results)
          .map((result) => result[0])
          .map((result) => result.transcript)
          .join('');
        setText(transcript);
      };

      recognitionRef.current = recognition;
    } else {
      setIsSpeechSupported(false);
    }
  }, []);

  useEffect(() => {
    if (textareaRef.current) {
      textareaRef.current.style.height = 'auto';
      textareaRef.current.style.height = `${textareaRef.current.scrollHeight}px`;
    }
  }, [text]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (recognitionRef.current && isRecording) {
      recognitionRef.current.stop();
    }
    if (text.trim()) {
      onSendMessage(text);
      setText('');
    }
  };

  const handleKeyDown = (e: KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSubmit(e);
    }
  };

  const toggleRecording = () => {
    if (!isSpeechSupported) {
      alert("Sorry, your browser doesn't support speech recognition.");
      return;
    }
    if (isRecording) {
      recognitionRef.current?.stop();
    } else {
      recognitionRef.current?.start();
    }
  };

  return (
    <form onSubmit={handleSubmit} className="flex items-end space-x-3 bg-white border border-gray-300 rounded-xl p-2 shadow-sm">
      <textarea
        ref={textareaRef}
        value={text}
        onChange={(e) => setText(e.target.value)}
        onKeyDown={handleKeyDown}
        placeholder={isRecording ? "Listening..." : "Ask about an AI concept..."}
        className="flex-1 bg-transparent p-2 resize-none outline-none text-black placeholder-gray-400 max-h-48"
        rows={1}
        disabled={isLoading}
        aria-label="Chat input"
      />
      {isSpeechSupported && (
        <button
          type="button"
          onClick={toggleRecording}
          disabled={isLoading}
          className={`p-3 rounded-lg ${isRecording ? 'bg-black hover:bg-gray-800 text-white' : 'bg-gray-200 hover:bg-gray-300 text-black'} disabled:bg-gray-100 disabled:cursor-not-allowed focus:outline-none focus:ring-2 focus:ring-black focus:ring-opacity-50 transition-colors`}
          aria-label={isRecording ? 'Stop voice input' : 'Start voice input'}
        >
          <MicrophoneIcon className="h-5 w-5" />
        </button>
      )}
      <button
        type="submit"
        disabled={isLoading || !text.trim()}
        className="p-3 rounded-lg bg-black text-white disabled:bg-gray-500 disabled:cursor-not-allowed hover:bg-gray-800 focus:outline-none focus:ring-2 focus:ring-black focus:ring-opacity-50 transition-colors"
        aria-label="Send message"
      >
        <SendIcon className="h-5 w-5" />
      </button>
    </form>
  );
};

export default ChatInput;