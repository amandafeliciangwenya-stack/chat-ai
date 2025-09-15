import React, { useState } from 'react';
// @ts-ignore
import ReactMarkdown from 'react-markdown';
// @ts-ignore
import remarkGfm from 'remark-gfm';
import { ChatMessage, MessageRole } from '../types';
import { UserIcon, BotIcon, ErrorIcon, ClipboardIcon, CheckIcon } from './icons';


interface ChatMessageProps {
  message: ChatMessage;
}

const ChatMessageComponent: React.FC<ChatMessageProps> = ({ message }) => {
  const [isCopied, setIsCopied] = useState(false);
  const isUser = message.role === MessageRole.USER;
  const isError = message.isError ?? false;

  const wrapperClasses = `flex items-start gap-4 animate-fade-in`;
  const iconClasses = `flex-shrink-0 h-8 w-8 rounded-full flex items-center justify-center`;
  
  const getMessageClasses = () => {
    const baseClasses = 'max-w-2xl px-5 py-3 rounded-2xl shadow-md';
    if (isUser) {
        return `${baseClasses} bg-black text-white rounded-br-none`;
    }
    if (isError) {
        return `${baseClasses} bg-gray-200 text-black border border-gray-300 rounded-bl-none`;
    }
    return `${baseClasses} bg-gray-100 text-black rounded-bl-none`;
  };

  const MarkdownComponents = {
    h1: (props: any) => <h1 className="text-2xl font-bold my-4" {...props} />,
    h2: (props: any) => <h2 className="text-xl font-semibold my-3" {...props} />,
    h3: (props: any) => <h3 className="text-lg font-semibold my-2" {...props} />,
    p: (props: any) => <p className="mb-4 leading-relaxed" {...props} />,
    ul: (props: any) => <ul className="list-disc list-inside mb-4 pl-4 space-y-1" {...props} />,
    ol: (props: any) => <ol className="list-decimal list-inside mb-4 pl-4 space-y-1" {...props} />,
    li: (props: any) => <li className="mb-1" {...props} />,
    code: (props: any) => {
        const { children, className } = props;
        const match = /language-(\w+)/.exec(className || '');
        return match ? (
          <div className="bg-gray-50 my-4 rounded-lg overflow-hidden border border-gray-200">
            <div className="bg-gray-100 px-4 py-2 text-xs text-gray-600 font-mono flex justify-between items-center">
                <span>{match[1]}</span>
            </div>
            <pre className="p-4 text-sm overflow-x-auto"><code className={className} {...props} /></pre>
          </div>
        ) : (
          <code className="bg-gray-200 text-black rounded-md px-1.5 py-0.5 font-mono text-sm" {...props}>
            {children}
          </code>
        );
      },
      a: (props: any) => <a className="text-black hover:underline" target="_blank" rel="noopener noreferrer" {...props} />,
      strong: (props: any) => <strong className="font-bold" {...props} />,
  };

  const handleCopy = () => {
    if (isCopied || !message.content) return;
    navigator.clipboard.writeText(message.content).then(() => {
      setIsCopied(true);
      setTimeout(() => setIsCopied(false), 2000);
    }).catch(err => {
      console.error('Failed to copy text: ', err);
    });
  };


  return (
    <div className={`${wrapperClasses} ${isUser ? 'justify-end' : 'justify-start'} ${!isUser && 'group'}`}>
      {!isUser && (
        <div className={`${iconClasses} ${isError ? 'bg-gray-500' : 'bg-black'}`}>
          {isError ? <ErrorIcon className="h-5 w-5 text-white" /> : <BotIcon className="h-5 w-5 text-white" />}
        </div>
      )}
      <div className={getMessageClasses()}>
          {isError ? (
            <p className="leading-relaxed px-2 py-1">{message.content}</p>
          ) : (
            <ReactMarkdown remarkPlugins={[remarkGfm]} components={MarkdownComponents}>
                {message.content}
            </ReactMarkdown>
          )}
      </div>
      {isUser && (
         <div className={`${iconClasses} bg-gray-200`}>
          <UserIcon className="h-5 w-5 text-black" />
        </div>
      )}
      {!isUser && !isError && message.content && (
        <button
          onClick={handleCopy}
          className="p-1.5 rounded-full bg-gray-100 hover:bg-gray-200 text-gray-600 self-center ml-2 opacity-0 group-hover:opacity-100 transition-opacity focus:opacity-100 outline-none focus:ring-2 focus:ring-black"
          aria-label={isCopied ? 'Copied to clipboard' : 'Copy message to clipboard'}
        >
          {isCopied ? (
            <CheckIcon className="h-4 w-4 text-green-600" />
          ) : (
            <ClipboardIcon className="h-4 w-4" />
          )}
        </button>
      )}
    </div>
  );
};

export default ChatMessageComponent;