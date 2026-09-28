import React, { useState, useRef, useEffect } from 'react';
import { 
  Bot, 
  Sparkles, 
  X, 
  Send, 
  RotateCcw, 
  Copy, 
  Check, 
  ChevronDown, 
  Terminal, 
  ShieldCheck, 
  ExternalLink,
  MessageSquare,
  HelpCircle
} from 'lucide-react';
import { ProfileData } from '../types';

interface Message {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  timestamp: string;
}

interface AIChatWidgetProps {
  profile: ProfileData;
}

const DEFAULT_SUGGESTIONS = [
  "What is Sahil's current role and experience?",
  "Tell me about the interactive Security Lab & CTF challenges",
  "Tell me about his professional certifications",
  "What API security and VAPT projects has he built?",
  "How can I contact Sahil for an opportunity?"
];

export function AIChatWidget({ profile }: AIChatWidgetProps) {
  const [isOpen, setIsOpen] = useState<boolean>(false);
  const [isTeaserDismissed, setIsTeaserDismissed] = useState<boolean>(false);
  const [messages, setMessages] = useState<Message[]>([
    {
      id: 'welcome-msg',
      role: 'assistant',
      content: `Hello! I'm **Sahil's AI Portfolio Assistant**. Ask me anything about Sahil's background as a **Security Architect**, his professional qualifications, enterprise networking projects, or VAPT skills!`,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    },
  ]);
  const [input, setInput] = useState<string>('');
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [hasUnread, setHasUnread] = useState<boolean>(false);

  const messagesEndRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  // Auto-scroll to bottom on new messages
  useEffect(() => {
    if (isOpen) {
      messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    }
  }, [messages, isOpen, isLoading]);

  // Focus input when modal opens
  useEffect(() => {
    if (isOpen) {
      setHasUnread(false);
      setTimeout(() => {
        inputRef.current?.focus();
      }, 150);
    }
  }, [isOpen]);

  const handleSendMessage = async (textToSend?: string) => {
    const messageContent = (textToSend || input).trim();
    if (!messageContent || isLoading) return;

    const userMessage: Message = {
      id: `user-${Date.now()}`,
      role: 'user',
      content: messageContent,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    };

    const newMessages = [...messages, userMessage];
    setMessages(newMessages);
    setInput('');
    setIsLoading(true);

    try {
      // Build conversation payload for Gemini API
      const apiMessages = newMessages
        .filter((m) => m.id !== 'welcome-msg') // exclude pure greeting
        .map((m) => ({
          role: m.role === 'assistant' ? 'assistant' : 'user',
          content: m.content,
        }));

      // If only the new message exists in history
      if (apiMessages.length === 0) {
        apiMessages.push({
          role: 'user',
          content: messageContent,
        });
      }

      const response = await fetch('/api/chat', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          messages: apiMessages,
        }),
      });

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        throw new Error(errorData.error || `Server responded with ${response.status}`);
      }

      const data = await response.json();
      const assistantMessage: Message = {
        id: `ai-${Date.now()}`,
        role: 'assistant',
        content: data.reply || "I didn't receive a response. Please try again.",
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      };

      setMessages((prev) => [...prev, assistantMessage]);
      if (!isOpen) setHasUnread(true);
    } catch (error: any) {
      console.error('Chat error:', error);
      const fallbackMsg: Message = {
        id: `error-${Date.now()}`,
        role: 'assistant',
        content: `⚠️ **Notice:** Unable to connect to the AI model right now (${error.message || 'Network error'}).\n\nHere is a quick summary:\n- **Role:** Security Architect at Crescent Technologies\n- **Specializations:** VAPT, Zero Trust Architecture, API Security & Network Defense\n- **Contact:** [${profile.email}](mailto:${profile.email}) | +91 8652671098`,
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      };
      setMessages((prev) => [...prev, fallbackMsg]);
    } finally {
      setIsLoading(false);
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSendMessage();
    }
  };

  const handleCopyText = (content: string, id: string) => {
    navigator.clipboard.writeText(content);
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 2000);
  };

  const handleResetChat = () => {
    setMessages([
      {
        id: `welcome-${Date.now()}`,
        role: 'assistant',
        content: `Chat cleared! Ask me anything about Sahil's cybersecurity credentials, VAPT audits, enterprise network engineering, or recent projects.`,
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      },
    ]);
  };

  // Simple Markdown renderer for bold, lists, links, inline code
  const renderFormattedContent = (text: string) => {
    const lines = text.split('\n');
    return (
      <div className="space-y-1.5 text-sm leading-relaxed">
        {lines.map((line, idx) => {
          if (!line.trim()) return <div key={idx} className="h-1" />;

          // Bullet points
          if (line.trim().startsWith('- ') || line.trim().startsWith('* ')) {
            const clean = line.trim().substring(2);
            return (
              <div key={idx} className="flex items-start gap-2 pl-1">
                <span className="text-indigo-400 dark:text-indigo-400 font-bold mt-1 text-xs">•</span>
                <span>{parseInlineFormatting(clean)}</span>
              </div>
            );
          }

          // Numbered lists
          const numMatch = line.trim().match(/^(\d+)\.\s+(.*)/);
          if (numMatch) {
            return (
              <div key={idx} className="flex items-start gap-2 pl-1">
                <span className="text-indigo-400 dark:text-indigo-400 font-semibold text-xs mt-0.5">{numMatch[1]}.</span>
                <span>{parseInlineFormatting(numMatch[2])}</span>
              </div>
            );
          }

          return <p key={idx}>{parseInlineFormatting(line)}</p>;
        })}
      </div>
    );
  };

  const parseInlineFormatting = (str: string) => {
    // Replace markdown links [text](url)
    const linkRegex = /\[([^\]]+)\]\(([^)]+)\)/g;
    const parts = [];
    let lastIdx = 0;
    let match;

    while ((match = linkRegex.exec(str)) !== null) {
      if (match.index > lastIdx) {
        parts.push(str.substring(lastIdx, match.index));
      }
      const label = match[1];
      const url = match[2];
      parts.push(
        <a
          key={match.index}
          href={url}
          target="_blank"
          rel="noopener noreferrer"
          className="text-indigo-500 hover:text-indigo-600 dark:text-indigo-400 dark:hover:text-indigo-300 underline font-medium inline-flex items-center gap-0.5"
        >
          {label}
          <ExternalLink className="w-3 h-3 inline" />
        </a>
      );
      lastIdx = linkRegex.lastIndex;
    }

    if (lastIdx < str.length) {
      parts.push(str.substring(lastIdx));
    }

    // Now process bold (**text**) and code (`code`) in parts
    return parts.map((part, pIdx) => {
      if (typeof part !== 'string') return part;

      // Handle bold **text**
      const boldSegments = part.split(/(\*\*[^*]+\*\*)/g);
      return boldSegments.map((seg, sIdx) => {
        if (seg.startsWith('**') && seg.endsWith('**')) {
          return (
            <strong key={`${pIdx}-${sIdx}`} className="font-semibold text-zinc-900 dark:text-white">
              {seg.slice(2, -2)}
            </strong>
          );
        }
        // Handle inline code `code`
        const codeSegments = seg.split(/(`[^`]+`)/g);
        return codeSegments.map((cSeg, cIdx) => {
          if (cSeg.startsWith('`') && cSeg.endsWith('`')) {
            return (
              <code
                key={`${pIdx}-${sIdx}-${cIdx}`}
                className="px-1.5 py-0.5 text-xs font-mono bg-zinc-100 dark:bg-zinc-800 text-indigo-600 dark:text-indigo-300 rounded border border-zinc-200 dark:border-zinc-700"
              >
                {cSeg.slice(1, -1)}
              </code>
            );
          }
          return cSeg;
        });
      });
    });
  };

  return (
    <>
      {/* Floating Trigger Button */}
      <div className="fixed bottom-6 right-6 z-40 flex flex-col items-end gap-3 pointer-events-none">
        {/* Interactive Teaser Badge */}
        {!isOpen && !isTeaserDismissed && (
          <div className="pointer-events-auto bg-white/95 dark:bg-zinc-900/95 backdrop-blur-md px-3.5 py-2.5 rounded-2xl shadow-xl border border-zinc-200/80 dark:border-zinc-800/80 text-xs font-medium text-zinc-800 dark:text-zinc-200 flex items-center gap-2.5 animate-bounce-short transition-all">
            <div className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
            <button
              onClick={() => setIsOpen(true)}
              className="hover:text-indigo-600 dark:hover:text-indigo-400 transition-colors text-left"
            >
              Ask AI about Sahil&apos;s Portfolio ✨
            </button>
            <button
              onClick={(e) => {
                e.stopPropagation();
                setIsTeaserDismissed(true);
              }}
              className="text-zinc-400 hover:text-zinc-600 dark:hover:text-zinc-200 p-0.5 rounded-full hover:bg-zinc-100 dark:hover:bg-zinc-800 transition-colors"
              title="Dismiss teaser"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          </div>
        )}

        {/* The Main Floating Round Button */}
        <button
          onClick={() => setIsOpen(!isOpen)}
          aria-label={isOpen ? "Close AI Chat" : "Open AI Chat"}
          className={`pointer-events-auto relative group flex items-center justify-center w-14 h-14 rounded-full shadow-2xl transition-all duration-300 active:scale-95 ${
            isOpen 
              ? 'bg-zinc-800 dark:bg-zinc-800 text-white hover:bg-zinc-700' 
              : 'bg-gradient-to-tr from-indigo-600 via-indigo-500 to-indigo-700 text-white hover:shadow-indigo-500/30 hover:scale-105 ring-4 ring-indigo-500/20'
          }`}
        >
          {isOpen ? (
            <X className="w-6 h-6 transition-transform duration-200 rotate-0 group-hover:rotate-90" />
          ) : (
            <div className="relative flex items-center justify-center">
              <Bot className="w-7 h-7" />
              <Sparkles className="w-3.5 h-3.5 absolute -top-1.5 -right-1.5 text-amber-300 animate-pulse" />
              {hasUnread && (
                <span className="absolute -top-1 -right-1 w-3.5 h-3.5 bg-red-500 rounded-full ring-2 ring-white dark:ring-zinc-900" />
              )}
            </div>
          )}
        </button>
      </div>

      {/* Floating Chat Modal Window */}
      {isOpen && (
        <div className="fixed bottom-24 right-4 sm:right-6 z-50 w-[calc(100vw-2rem)] sm:w-[420px] h-[550px] max-h-[80vh] flex flex-col bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-2xl sm:rounded-3xl shadow-2xl overflow-hidden animate-in fade-in slide-in-from-bottom-6 duration-200">
          {/* Header */}
          <div className="px-4 py-3.5 bg-zinc-50/90 dark:bg-zinc-950/80 backdrop-blur-md border-b border-zinc-200 dark:border-zinc-800/80 flex items-center justify-between">
            <div className="flex items-center gap-2.5">
              <div className="relative flex items-center justify-center w-9 h-9 rounded-xl bg-gradient-to-tr from-indigo-600 to-indigo-500 text-white shadow-md">
                <Bot className="w-5 h-5" />
                <span className="absolute bottom-0 right-0 w-2.5 h-2.5 bg-emerald-500 border-2 border-white dark:border-zinc-900 rounded-full" />
              </div>
              <div>
                <div className="flex items-center gap-1.5">
                  <h3 className="text-sm font-bold text-zinc-900 dark:text-white">Sahil AI Assistant</h3>
                </div>
                <p className="text-[11px] text-zinc-500 dark:text-zinc-400">
                  Portfolio & Security Architecture Q&A
                </p>
              </div>
            </div>

            <div className="flex items-center gap-1">
              <button
                onClick={handleResetChat}
                title="Clear conversation"
                className="p-1.5 rounded-lg text-zinc-400 hover:text-zinc-600 dark:hover:text-zinc-200 hover:bg-zinc-200/60 dark:hover:bg-zinc-800 transition-colors"
              >
                <RotateCcw className="w-4 h-4" />
              </button>
              <button
                onClick={() => setIsOpen(false)}
                title="Minimize chat"
                className="p-1.5 rounded-lg text-zinc-400 hover:text-zinc-600 dark:hover:text-zinc-200 hover:bg-zinc-200/60 dark:hover:bg-zinc-800 transition-colors"
              >
                <ChevronDown className="w-4 h-4" />
              </button>
            </div>
          </div>

          {/* Chat Messages Body */}
          <div className="flex-1 overflow-y-auto p-4 space-y-3.5 bg-zinc-50/50 dark:bg-zinc-900/50">
            {messages.map((msg) => {
              const isUser = msg.role === 'user';
              return (
                <div
                  key={msg.id}
                  className={`flex flex-col ${isUser ? 'items-end' : 'items-start'} group`}
                >
                  <div className="flex items-end gap-2 max-w-[88%]">
                    {!isUser && (
                      <div className="w-6 h-6 rounded-lg bg-indigo-500/10 dark:bg-indigo-500/20 text-indigo-600 dark:text-indigo-400 flex items-center justify-center shrink-0 mb-1 border border-indigo-500/20">
                        <Bot className="w-3.5 h-3.5" />
                      </div>
                    )}
                    
                    <div
                      className={`relative px-3.5 py-2.5 rounded-2xl shadow-sm text-sm ${
                        isUser
                          ? 'bg-indigo-600 text-white rounded-br-xs'
                          : 'bg-white dark:bg-zinc-800/90 text-zinc-800 dark:text-zinc-200 border border-zinc-200/70 dark:border-zinc-700/60 rounded-bl-xs'
                      }`}
                    >
                      {isUser ? (
                        <p className="whitespace-pre-wrap">{msg.content}</p>
                      ) : (
                        renderFormattedContent(msg.content)
                      )}

                      {!isUser && (
                        <button
                          onClick={() => handleCopyText(msg.content, msg.id)}
                          className="opacity-0 group-hover:opacity-100 transition-opacity absolute -bottom-3 right-2 p-1 bg-white dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 rounded-md shadow-xs text-zinc-400 hover:text-zinc-700 dark:hover:text-zinc-200"
                          title="Copy response"
                        >
                          {copiedId === msg.id ? (
                            <Check className="w-3 h-3 text-emerald-500" />
                          ) : (
                            <Copy className="w-3 h-3" />
                          )}
                        </button>
                      )}
                    </div>
                  </div>

                  <span className="text-[10px] text-zinc-400 mt-1 px-1">
                    {msg.timestamp}
                  </span>
                </div>
              );
            })}

            {/* Thinking / Loading indicator */}
            {isLoading && (
              <div className="flex items-center gap-2 max-w-[85%]">
                <div className="w-6 h-6 rounded-lg bg-indigo-500/10 dark:bg-indigo-500/20 text-indigo-600 dark:text-indigo-400 flex items-center justify-center shrink-0 border border-indigo-500/20">
                  <Bot className="w-3.5 h-3.5" />
                </div>
                <div className="px-4 py-3 bg-white dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700/60 rounded-2xl rounded-bl-xs shadow-sm flex items-center gap-1.5 text-zinc-500 text-xs">
                  <span className="w-1.5 h-1.5 bg-indigo-500 rounded-full animate-bounce [animation-delay:-0.3s]" />
                  <span className="w-1.5 h-1.5 bg-indigo-500 rounded-full animate-bounce [animation-delay:-0.15s]" />
                  <span className="w-1.5 h-1.5 bg-indigo-500 rounded-full animate-bounce" />
                  <span className="ml-1 text-[11px] font-medium text-zinc-400">Analyzing portfolio data...</span>
                </div>
              </div>
            )}

            <div ref={messagesEndRef} />
          </div>

          {/* Quick Prompts Chips Bar */}
          <div className="px-3 py-2 bg-zinc-100/70 dark:bg-zinc-950/60 border-t border-zinc-200/80 dark:border-zinc-800/80 overflow-x-auto no-scrollbar flex items-center gap-1.5">
            <span className="text-[10px] uppercase font-semibold text-zinc-400 shrink-0 pl-1 flex items-center gap-1">
              <Sparkles className="w-3 h-3 text-indigo-500" /> Prompts:
            </span>
            {DEFAULT_SUGGESTIONS.map((sug, sIdx) => (
              <button
                key={sIdx}
                onClick={() => handleSendMessage(sug)}
                disabled={isLoading}
                className="shrink-0 text-xs bg-white dark:bg-zinc-800 hover:bg-indigo-50 dark:hover:bg-indigo-950/40 text-zinc-700 dark:text-zinc-300 hover:text-indigo-600 dark:hover:text-indigo-300 px-2.5 py-1 rounded-full border border-zinc-200 dark:border-zinc-700 transition-colors whitespace-nowrap disabled:opacity-50"
              >
                {sug}
              </button>
            ))}
          </div>

          {/* Input Area */}
          <div className="p-3 bg-white dark:bg-zinc-900 border-t border-zinc-200 dark:border-zinc-800 flex items-center gap-2">
            <input
              ref={inputRef}
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={handleKeyDown}
              placeholder="Ask about certifications, projects, skills..."
              disabled={isLoading}
              className="flex-1 bg-zinc-100 dark:bg-zinc-800/80 text-zinc-900 dark:text-zinc-100 text-sm px-3.5 py-2.5 rounded-xl border border-transparent focus:border-indigo-500 focus:bg-white dark:focus:bg-zinc-800 outline-none transition-all placeholder:text-zinc-400 dark:placeholder:text-zinc-500 disabled:opacity-60"
            />
            <button
              onClick={() => handleSendMessage()}
              disabled={!input.trim() || isLoading}
              className="flex items-center justify-center w-10 h-10 rounded-xl bg-indigo-600 text-white hover:bg-indigo-500 active:scale-95 transition-all disabled:opacity-40 disabled:cursor-not-allowed shadow-md shrink-0"
              title="Send message"
            >
              <Send className="w-4 h-4" />
            </button>
          </div>
        </div>
      )}
    </>
  );
}
