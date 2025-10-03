'use client';

import { useEffect, useRef, useState } from 'react';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { cn } from '@/lib/utils';

export type ConversationMessage = {
  id: string;
  role: 'USER' | 'ASSISTANT' | 'SYSTEM';
  content: string;
  createdAt: string;
};

type Status = 'idle' | 'streaming' | 'error';

export function ChatPanel({ initialMessages }: { initialMessages: ConversationMessage[] }) {
  const [messages, setMessages] = useState<ConversationMessage[]>(initialMessages);
  const [input, setInput] = useState('');
  const [status, setStatus] = useState<Status>('idle');
  const messagesEndRef = useRef<HTMLDivElement | null>(null);
  const lastPromptRef = useRef<string>('');

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const sendMessage = async (prompt: string) => {
    setStatus('streaming');
    lastPromptRef.current = prompt;
    const userMessage: ConversationMessage = {
      id: crypto.randomUUID(),
      role: 'USER',
      content: prompt,
      createdAt: new Date().toISOString()
    };
    const assistantMessage: ConversationMessage = {
      id: crypto.randomUUID(),
      role: 'ASSISTANT',
      content: '',
      createdAt: new Date().toISOString()
    };
    setMessages((prev) => [...prev, userMessage, assistantMessage]);
    try {
      const response = await fetch('/api/openai/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ prompt })
      });
      if (!response.body) {
        throw new Error('Streaming not supported.');
      }
      const reader = response.body.getReader();
      const decoder = new TextDecoder();
      let assistantContent = '';

      // Stream chunks to UI
      while (true) {
        const { done, value } = await reader.read();
        if (done) break;
        assistantContent += decoder.decode(value, { stream: true });
        setMessages((prev) => {
          const updated = [...prev];
          const index = updated.findIndex((msg) => msg.id === assistantMessage.id);
          if (index !== -1) {
            updated[index] = { ...updated[index], content: assistantContent };
          }
          return updated;
        });
      }
      setStatus('idle');
    } catch (error) {
      console.error(error);
      setStatus('error');
    }
  };

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!input.trim()) return;
    const prompt = input.trim();
    setInput('');
    await sendMessage(prompt);
  };

  const handleRetry = async () => {
    const lastPrompt = lastPromptRef.current;
    if (!lastPrompt) return;
    await sendMessage(lastPrompt);
  };

  const handleClear = async () => {
    await fetch('/api/openai/clear', { method: 'POST' });
    lastPromptRef.current = '';
    setMessages([]);
  };

  const handleCopy = async (content: string) => {
    await navigator.clipboard.writeText(content);
  };

  return (
    <div className="flex flex-col gap-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-semibold">AI Concierge</h1>
          <p className="text-sm text-muted-foreground">Answers stay private to your workspace.</p>
        </div>
        <div className="flex items-center gap-2">
          <Button variant="outline" size="sm" onClick={handleRetry} disabled={!lastPromptRef.current || status === 'streaming'}>
            Retry
          </Button>
          <Button variant="ghost" size="sm" onClick={handleClear}>
            Clear
          </Button>
        </div>
      </div>
      <div className="flex flex-col gap-4 rounded-2xl border bg-card/80 p-6">
        {messages.length === 0 ? (
          <p className="text-sm text-muted-foreground">Ask a question to start the conversation.</p>
        ) : (
          messages.map((message) => (
            <div
              key={message.id}
              className={cn('flex flex-col gap-2 rounded-xl p-4', {
                'bg-muted/60 ml-auto w-full max-w-xl': message.role === 'USER',
                'bg-background/60 w-full max-w-3xl shadow-sm': message.role !== 'USER'
              })}
            >
              <div className="flex items-center justify-between text-xs uppercase tracking-wide text-muted-foreground">
                <span>{message.role === 'USER' ? 'You' : 'Assistant'}</span>
                <span>{new Date(message.createdAt).toLocaleTimeString()}</span>
              </div>
              <p className="whitespace-pre-wrap text-sm leading-relaxed">{message.content}</p>
              {message.role === 'ASSISTANT' && message.content && (
                <Button variant="link" size="sm" className="self-start p-0 text-xs" onClick={() => handleCopy(message.content)}>
                  Copy
                </Button>
              )}
            </div>
          ))
        )}
        <div ref={messagesEndRef} />
      </div>
      <form onSubmit={handleSubmit} className="space-y-4">
        <Textarea
          value={input}
          onChange={(event) => setInput(event.target.value)}
          placeholder="Ask about onboarding, billing, or launch checklists…"
          rows={4}
        />
        <div className="flex items-center justify-end gap-3">
          {status === 'error' && <span className="text-sm text-destructive">Something went wrong. Retry?</span>}
          <Button type="submit" disabled={status === 'streaming'}>
            {status === 'streaming' ? 'Thinking…' : 'Send'}
          </Button>
        </div>
      </form>
    </div>
  );
}
