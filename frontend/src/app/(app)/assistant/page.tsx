'use client';

import { FormEvent, useEffect, useRef, useState } from 'react';
import { ArrowUp, Bot, RotateCcw, Sparkles } from 'lucide-react';
import { useResumes } from '@/components/resume-picker';
import { Button, Select } from '@/components/ui';
import { api, errorMessage } from '@/lib/api';
import { useAuth } from '@/lib/auth';
import { cn } from '@/lib/utils';

type Message = { role: 'user' | 'assistant'; content: string; suggestions?: string[] };

const STARTERS = ['How can I improve my resume summary?', 'Which skills should I highlight for my role?', 'How do I explain an employment gap?', 'Suggest job titles that fit my experience', 'How should a fresher write a CV?', 'Tips for my next interview'];

export default function AssistantPage() {
  const { user } = useAuth();
  const resumes = useResumes();
  const [resumeId, setResumeId] = useState('');
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState('');
  const [thinking, setThinking] = useState(false);
  const scroller = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLTextAreaElement>(null);

  useEffect(() => { if (resumes?.length && !resumeId) setResumeId(resumes[0].id); }, [resumes, resumeId]);
  useEffect(() => { scroller.current?.scrollTo({ top: scroller.current.scrollHeight, behavior: 'smooth' }); }, [messages, thinking]);

  async function send(text: string) {
    const message = text.trim();
    if (!message || thinking) return;
    setMessages((current) => [...current, { role: 'user', content: message }]);
    setInput('');
    setThinking(true);
    const context = messages.slice(-4).map((item) => `${item.role}: ${item.content}`).join('\n').slice(-3500);
    try {
      const [response] = await Promise.all([
        api.post<{ reply: string; suggestions: string[] }>('/ai/chat', { message, context: context || undefined, resumeId: resumeId || undefined }),
        new Promise((resolve) => setTimeout(resolve, 650)),
      ]);
      setMessages((current) => [...current, { role: 'assistant', content: response.data.reply, suggestions: response.data.suggestions }]);
    } catch (error) {
      setMessages((current) => [...current, { role: 'assistant', content: `⚠️ ${errorMessage(error)}` }]);
    } finally {
      setThinking(false);
      inputRef.current?.focus();
    }
  }

  const onSubmit = (event: FormEvent) => { event.preventDefault(); void send(input); };
  const last = messages[messages.length - 1];

  return (
    <div className="-my-2 flex h-[calc(100dvh-7rem)] flex-col overflow-hidden rounded-3xl border bg-card shadow-soft lg:h-[calc(100dvh-5rem)]">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b px-5 py-3.5">
        <div className="flex items-center gap-3">
          <span className="grid h-10 w-10 place-items-center rounded-xl bg-gradient-to-br from-indigo-500 to-fuchsia-500 text-white shadow-glow"><Bot className="h-5 w-5" /></span>
          <div><p className="font-semibold">AI career coach</p><p className="flex items-center gap-1.5 text-xs text-success"><span className="h-1.5 w-1.5 rounded-full bg-success" /> Online · answers in English or বাংলা</p></div>
        </div>
        <div className="flex items-center gap-2">
          {resumes && resumes.length > 0 && (
            <Select value={resumeId} onChange={(event) => setResumeId(event.target.value)} className="h-9 w-auto max-w-[220px] text-xs" aria-label="Resume context">
              <option value="">No resume context</option>
              {resumes.map((resume) => <option key={resume.id} value={resume.id}>Using: {resume.title}</option>)}
            </Select>
          )}
          {messages.length > 0 && <Button size="icon-sm" variant="ghost" onClick={() => setMessages([])} title="New conversation"><RotateCcw className="h-4 w-4" /></Button>}
        </div>
      </div>

      <div ref={scroller} className="scrollbar-thin flex-1 overflow-y-auto px-4 py-6 sm:px-8">
        {messages.length === 0 ? (
          <div className="mx-auto flex h-full max-w-xl flex-col items-center justify-center text-center">
            <div className="grid h-16 w-16 place-items-center rounded-3xl bg-gradient-to-br from-indigo-500 to-fuchsia-500 text-white shadow-glow"><Sparkles className="h-8 w-8" /></div>
            <h1 className="mt-5 text-2xl font-bold">Hi {user?.name.split(' ')[0]}, how can I help?</h1>
            <p className="mt-2 text-muted-foreground">Ask anything about your CV, job search or interviews. I’ll use your resume to personalise the advice.</p>
            <div className="mt-8 grid w-full gap-2 sm:grid-cols-2">
              {STARTERS.map((starter) => <button key={starter} onClick={() => send(starter)} className="rounded-2xl border bg-background px-4 py-3 text-left text-sm transition hover:border-primary/40 hover:bg-primary-soft/40">{starter}</button>)}
            </div>
          </div>
        ) : (
          <div className="mx-auto grid max-w-3xl gap-5">
            {messages.map((message, index) => (
              <div key={index} className={cn('flex gap-3', message.role === 'user' && 'justify-end')}>
                {message.role === 'assistant' && <span className="mt-1 grid h-8 w-8 shrink-0 place-items-center rounded-lg bg-gradient-to-br from-indigo-500 to-fuchsia-500 text-white"><Bot className="h-4 w-4" /></span>}
                <div className={cn('max-w-[85%] animate-fade-up rounded-2xl px-4 py-3 text-[14.5px] leading-relaxed', message.role === 'user' ? 'rounded-br-md bg-primary text-primary-foreground' : 'rounded-bl-md bg-muted/70')}>
                  {message.role === 'assistant' ? <RichText text={message.content} /> : message.content}
                </div>
              </div>
            ))}
            {thinking && (
              <div className="flex gap-3"><span className="grid h-8 w-8 place-items-center rounded-lg bg-gradient-to-br from-indigo-500 to-fuchsia-500 text-white"><Bot className="h-4 w-4" /></span>
                <div className="flex items-center gap-1 rounded-2xl rounded-bl-md bg-muted/70 px-4 py-4">{[0, 1, 2].map((dot) => <span key={dot} className="h-2 w-2 animate-bounce rounded-full bg-muted-foreground/60" style={{ animationDelay: `${dot * 0.15}s` }} />)}</div>
              </div>
            )}
            {!thinking && last?.role === 'assistant' && last.suggestions && last.suggestions.length > 0 && (
              <div className="ml-11 flex flex-wrap gap-2">{last.suggestions.map((suggestion) => <button key={suggestion} onClick={() => send(suggestion)} className="rounded-full border bg-background px-3 py-1.5 text-xs font-medium transition hover:border-primary/40 hover:text-primary">{suggestion}</button>)}</div>
            )}
          </div>
        )}
      </div>

      <form onSubmit={onSubmit} className="border-t bg-background/60 p-3 sm:p-4">
        <div className="mx-auto flex max-w-3xl items-end gap-2 rounded-2xl border bg-card p-2 shadow-soft focus-within:ring-4 focus-within:ring-primary/10">
          <textarea ref={inputRef} rows={1} value={input} onChange={(event) => setInput(event.target.value)} onKeyDown={(event) => { if (event.key === 'Enter' && !event.shiftKey) { event.preventDefault(); void send(input); } }} placeholder="Ask about your CV, skills, interviews…" className="max-h-40 min-h-[40px] flex-1 resize-none bg-transparent px-2 py-2 text-sm outline-none" maxLength={2000} />
          <Button type="submit" size="icon" disabled={!input.trim() || thinking} aria-label="Send"><ArrowUp className="h-4 w-4" /></Button>
        </div>
      </form>
    </div>
  );
}

/** Minimal, safe markdown: paragraphs, **bold**, bullet and numbered lists. */
function RichText({ text }: { text: string }) {
  const blocks = text.split(/\n{2,}/);
  const inline = (value: string) => value.split(/(\*\*[^*]+\*\*)/g).map((part, index) => (part.startsWith('**') && part.endsWith('**') ? <strong key={index}>{part.slice(2, -2)}</strong> : part));
  return (
    <div className="grid gap-2.5">
      {blocks.map((block, index) => {
        const lines = block.split('\n').filter(Boolean);
        if (lines.length && lines.every((line) => /^\s*[-•*]\s+/.test(line))) return <ul key={index} className="grid list-disc gap-1 pl-5">{lines.map((line, i) => <li key={i}>{inline(line.replace(/^\s*[-•*]\s+/, ''))}</li>)}</ul>;
        if (lines.length && lines.every((line) => /^\s*\d+[.)]\s+/.test(line))) return <ol key={index} className="grid list-decimal gap-1 pl-5">{lines.map((line, i) => <li key={i}>{inline(line.replace(/^\s*\d+[.)]\s+/, ''))}</li>)}</ol>;
        if (/^#{1,3}\s/.test(block)) return <p key={index} className="font-semibold">{inline(block.replace(/^#{1,3}\s/, ''))}</p>;
        return <p key={index}>{lines.map((line, i) => <span key={i}>{inline(line)}{i < lines.length - 1 && <br />}</span>)}</p>;
      })}
    </div>
  );
}
