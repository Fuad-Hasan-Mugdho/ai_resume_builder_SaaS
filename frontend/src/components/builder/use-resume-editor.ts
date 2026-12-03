'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import type { ResumeData } from '@/types/resume';
import { api, errorMessage } from '@/lib/api';

export type Access = { status: 'ACTIVE' | 'LOCKED' | 'PENDING' | 'REJECTED' | 'EXPIRED'; expiresAt: string | null; transactionId: string | null; rejectionNote: string | null; downloads: number };
export type SavedResume = { id: string; title: string; updatedAt: string; atsScore: number | null; templateId: string | null; resumeDataJson: ResumeData; access: Access };
export type SaveState = 'idle' | 'saving' | 'saved' | 'error' | 'offline';

const HISTORY_LIMIT = 80;

/** Loads one resume, keeps an undo history and auto-saves changes (debounced). */
export function useResumeEditor(id: string) {
  const [resume, setResume] = useState<SavedResume | null>(null);
  const [data, setDataState] = useState<ResumeData | null>(null);
  const [title, setTitleState] = useState('');
  const [error, setError] = useState('');
  const [saveState, setSaveState] = useState<SaveState>('idle');
  const [lastSaved, setLastSaved] = useState<Date | null>(null);
  const past = useRef<ResumeData[]>([]);
  const future = useRef<ResumeData[]>([]);
  const [, bump] = useState(0);
  const dirty = useRef(false);
  const pending = useRef<{ data: ResumeData; title: string } | null>(null);
  const timer = useRef<number>();
  const lastPush = useRef(0);

  const load = useCallback(async () => {
    try {
      const response = await api.get<SavedResume>(`/resumes/${id}`);
      setResume(response.data);
      setDataState(response.data.resumeDataJson);
      setTitleState(response.data.title);
      setLastSaved(new Date(response.data.updatedAt));
    } catch (requestError) {
      setError(errorMessage(requestError, 'Could not open this resume.'));
    }
  }, [id]);

  useEffect(() => { void load(); }, [load]);

  const flush = useCallback(async () => {
    window.clearTimeout(timer.current);
    const payload = pending.current;
    if (!payload) return;
    pending.current = null;
    setSaveState('saving');
    try {
      await api.put(`/resumes/${id}`, { title: payload.title, resumeDataJson: payload.data });
      if (!pending.current) {
        dirty.current = false;
        setSaveState('saved');
      }
      setLastSaved(new Date());
    } catch (requestError) {
      pending.current = pending.current || payload;
      setSaveState(typeof navigator !== 'undefined' && !navigator.onLine ? 'offline' : 'error');
      console.warn(errorMessage(requestError));
      timer.current = window.setTimeout(() => void flush(), 5000);
    }
  }, [id]);

  const schedule = useCallback((nextData: ResumeData, nextTitle: string) => {
    dirty.current = true;
    pending.current = { data: nextData, title: nextTitle };
    setSaveState('saving');
    window.clearTimeout(timer.current);
    timer.current = window.setTimeout(() => void flush(), 900);
  }, [flush]);

  const titleRef = useRef(title);
  titleRef.current = title;
  const dataRef = useRef(data);
  dataRef.current = data;

  /** Update the document. Rapid successive edits (typing) are merged into one undo step. */
  const update = useCallback((updater: (current: ResumeData) => ResumeData) => {
    setDataState((current) => {
      if (!current) return current;
      const next = updater(current);
      if (next === current) return current;
      const now = Date.now();
      if (now - lastPush.current > 700) {
        past.current = [...past.current.slice(-HISTORY_LIMIT + 1), current];
        future.current = [];
        lastPush.current = now;
      }
      schedule(next, titleRef.current);
      return next;
    });
    bump((value) => value + 1);
  }, [schedule]);

  const setTitle = useCallback((value: string) => {
    setTitleState(value);
    if (dataRef.current) schedule(dataRef.current, value || 'Untitled resume');
  }, [schedule]);

  const undo = useCallback(() => {
    const previous = past.current.pop();
    if (!previous || !dataRef.current) return;
    future.current.push(dataRef.current);
    setDataState(previous);
    schedule(previous, titleRef.current);
    lastPush.current = 0;
    bump((value) => value + 1);
  }, [schedule]);

  const redo = useCallback(() => {
    const next = future.current.pop();
    if (!next || !dataRef.current) return;
    past.current.push(dataRef.current);
    setDataState(next);
    schedule(next, titleRef.current);
    lastPush.current = 0;
    bump((value) => value + 1);
  }, [schedule]);

  // Keyboard shortcuts.
  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      const mod = event.metaKey || event.ctrlKey;
      if (!mod) return;
      const target = event.target as HTMLElement;
      const key = event.key.toLowerCase();
      if (key === 's') { event.preventDefault(); void flush(); return; }
      // Let native undo work inside text fields unless the user used shift (redo) explicitly.
      if (key === 'z' && !(target.tagName === 'INPUT' || target.tagName === 'TEXTAREA')) {
        event.preventDefault();
        if (event.shiftKey) redo(); else undo();
      }
      if (key === 'y' && !(target.tagName === 'INPUT' || target.tagName === 'TEXTAREA')) { event.preventDefault(); redo(); }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [flush, undo, redo]);

  // Warn before leaving with unsaved changes; save when the tab is hidden.
  useEffect(() => {
    const beforeUnload = (event: BeforeUnloadEvent) => { if (dirty.current) { event.preventDefault(); event.returnValue = ''; } };
    const onHide = () => { if (document.visibilityState === 'hidden') void flush(); };
    window.addEventListener('beforeunload', beforeUnload);
    document.addEventListener('visibilitychange', onHide);
    return () => {
      window.removeEventListener('beforeunload', beforeUnload);
      document.removeEventListener('visibilitychange', onHide);
      void flush();
    };
  }, [flush]);

  return {
    resume, data, title, error, saveState, lastSaved,
    update, setTitle, undo, redo, flush, reload: load, setResume,
    canUndo: past.current.length > 0, canRedo: future.current.length > 0,
  };
}
