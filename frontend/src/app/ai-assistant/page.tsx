'use client';

import { FormEvent, useState } from 'react';
import { api } from '@/lib/api';
import { Badge, Button, Card, Input, PageHeading, Textarea } from '@/components/ui';
import { useRequireAuth } from '@/hooks/use-require-auth';

export default function AiAssistantPage() {
  const authReady = useRequireAuth();
  const [message, setMessage] = useState('');
  const [context, setContext] = useState('I am applying for software engineer jobs');
  const [reply, setReply] = useState('');
  const [loading, setLoading] = useState(false);

  async function ask(e: FormEvent) {
    e.preventDefault();
    const token = localStorage.getItem('token');
    if (!token) return;
    setLoading(true);
    try {
      const res = await api.post('/ai/chat-assistant', { message, context }, { headers: { Authorization: `Bearer ${token}` } });
      setReply(res.data.reply || 'No response');
    } finally { setLoading(false); }
  }

  if (!authReady) return <div className="h-72 animate-pulse rounded-3xl bg-slate-200/70" />;

  return (
    <div className="space-y-8"><PageHeading eyebrow="Private & free" title="Career writing assistant" description="Ask focused questions about your CV, skills, achievements or target role." actions={<Badge>Local guidance</Badge>} /><div className="grid gap-5 lg:grid-cols-[.72fr_1.28fr]"><Card><p className="text-xs font-black uppercase tracking-wider text-slate-400">Your context</p><Textarea className="mt-3 min-h-32" rows={5} value={context} onChange={(e) => setContext(e.target.value)} placeholder="Tell us about your background and target role" /><p className="mt-6 text-xs font-black uppercase tracking-wider text-slate-400">Quick prompts</p><div className="mt-3 flex flex-wrap gap-2">{['Improve my summary', 'Skills to highlight', 'Quantify achievements', 'Suggest job titles'].map((prompt) => <button type="button" className={`rounded-full border px-3 py-2 text-xs font-bold transition ${message === prompt ? 'border-blue-500 bg-blue-50 text-blue-700' : 'bg-white text-slate-600 hover:border-blue-300'}`} key={prompt} onClick={() => setMessage(prompt)}>{prompt}</button>)}</div></Card><Card className="flex min-h-[460px] flex-col p-0"><div className="flex items-center gap-3 border-b p-5"><span className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-blue-600 to-indigo-600 text-white">✦</span><div><p className="font-black text-slate-900">ResumeAI Coach</p><p className="text-xs text-emerald-600"><span className="mr-1 inline-block h-1.5 w-1.5 rounded-full bg-emerald-500" />Ready to help</p></div></div><div className="flex flex-1 flex-col justify-end bg-slate-50/50 p-5">{reply ? <div className="max-w-[92%] rounded-2xl rounded-bl-md bg-white p-4 text-sm leading-7 text-slate-700 shadow-sm">{reply}</div> : <div className="m-auto max-w-sm text-center"><div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-blue-50 text-2xl">✦</div><p className="mt-4 font-black text-slate-900">Ask one clear question</p><p className="mt-1 text-sm leading-6 text-slate-500">The assistant gives concise, practical suggestions based on your context.</p></div>}</div><form onSubmit={ask} className="flex gap-2 border-t bg-white p-4"><Input required className="flex-1" value={message} onChange={(e) => setMessage(e.target.value)} placeholder="Ask about your CV or career…" /><Button disabled={loading} type="submit">{loading ? 'Thinking…' : 'Send'} <span>→</span></Button></form></Card></div></div>
  );
}
