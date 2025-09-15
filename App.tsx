import React, { useState, useEffect, useRef, useCallback } from 'react';
import { ChatMessage, MessageRole } from './types';
import { streamMessage } from './services/geminiService';
import ChatMessageComponent from './components/ChatMessage';
import ChatInput from './components/ChatInput';
import ExamplePrompts from './components/ExamplePrompts';
import { BotIcon } from './components/icons';
import { WELCOME_MESSAGE, EXAMPLE_PROMPTS } from './constants';

const App: React.FC = () => {
  const [messages, setMessages] = useState<ChatMessage[]>([
    { role: MessageRole.MODEL, content: WELCOME_MESSAGE },
  ]);
  const [isLoading, setIsLoading] = useState(false);

  const chatContainerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (chatContainerRef.current) {
      chatContainerRef.current.scrollTop = chatContainerRef.current.scrollHeight;
    }
  }, [messages]);

  const handleSendMessage = useCallback(async (inputText: string) => {
    if (!inputText.trim() || isLoading) return;

    const newUserMessage: ChatMessage = { role: MessageRole.USER, content: inputText };
    setMessages(prev => [...prev, newUserMessage]);
    setIsLoading(true);

    const assistantMessageId = Date.now();
    let fullResponse = '';
    setMessages(prev => [...prev, { id: assistantMessageId, role: MessageRole.MODEL, content: '...' }]);

    try {
      const stream = streamMessage(inputText);
      for await (const chunk of stream) {
        fullResponse += chunk;
        setMessages(prev =>
          prev.map(msg =>
            msg.id === assistantMessageId ? { ...msg, content: fullResponse + '...' } : msg
          )
        );
      }
      setMessages(prev =>
        prev.map(msg =>
          msg.id === assistantMessageId ? { ...msg, content: fullResponse } : msg
        )
      );
    } catch (err) {
      console.error(err);
      const userFriendlyError = "Sorry, I encountered an error. This could be due to a network issue or a problem with the AI service. Please try again in a moment.";
      setMessages(prev =>
        prev.map(msg =>
          msg.id === assistantMessageId
            ? { ...msg, content: userFriendlyError, isError: true }
            : msg
        )
      );
    } finally {
      setIsLoading(false);
    }
  }, [isLoading]);

  return (
    <div className="flex flex-col h-screen bg-white text-black font-sans">
      <header className="bg-white/80 backdrop-blur-sm p-4 border-b border-gray-200 shadow-sm flex items-center space-x-3 sticky top-0 z-10">
        <div className="p-2 bg-black rounded-full">
          <BotIcon className="h-6 w-6 text-white" />
        </div>
        <div>
          <h1 className="text-xl font-bold text-black">AI Knowledge Assistant</h1>
          <p className="text-sm text-gray-500">Your guide to the world of AI</p>
        </div>
      </header>

      <main ref={chatContainerRef} className="flex-1 overflow-y-auto p-4 md:p-6 space-y-6">
        {messages.map((msg, index) => (
          <ChatMessageComponent key={index} message={msg} />
        ))}
         {messages.length <= 1 && <ExamplePrompts onPromptClick={handleSendMessage} prompts={EXAMPLE_PROMPTS} />}
      </main>

      <footer className="p-4 md:p-6 border-t border-gray-200 bg-white/80 backdrop-blur-sm sticky bottom-0">
        <div className="max-w-4xl mx-auto">
          <ChatInput onSendMessage={handleSendMessage} isLoading={isLoading} />
        </div>
      </footer>
    </div>
  );
};

export default App;