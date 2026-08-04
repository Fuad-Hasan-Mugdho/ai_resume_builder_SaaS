'use client';

import { FormEvent, useEffect, useMemo, useState } from 'react';
import { useRouter } from 'next/navigation';
import { api } from '@/lib/api';
import { Badge, Button, Card, Input, PageHeading, Textarea } from '@/components/ui';
import { Education, emptyResume, Experience, Project, ResumeData, resumeToText } from '@/types/resume';
import { useRequireAuth } from '@/hooks/use-require-auth';

type StoredResume = { id: string; title: string; templateId?: string; resumeDataJson: ResumeData };
type ResumeTemplate = { id: string; name: string; htmlStructure?: string; isPremium: boolean };
type ResumePayment = { resumeId?: string; status: string; accessExpiresAt?: string };

const labels = {
  en: { summary: 'Professional Summary', experience: 'Work Experience', education: 'Education', skills: 'Skills', projects: 'Projects', certifications: 'Certifications', awards: 'Awards' },
  bn: { summary: 'পেশাগত সারসংক্ষেপ', experience: 'কর্ম অভিজ্ঞতা', education: 'শিক্ষা', skills: 'দক্ষতা', projects: 'প্রকল্প', certifications: 'সনদ', awards: 'পুরস্কার' },
};

function authHeaders() {
  return { Authorization: `Bearer ${localStorage.getItem('token') || ''}` };
}

export default function ResumeBuilderPage() {
  const authReady = useRequireAuth();
  const router = useRouter();
  const [step, setStep] = useState(0);
  const [title, setTitle] = useState('My Professional Resume');
  const [data, setData] = useState<ResumeData>(emptyResume);
  const [resumes, setResumes] = useState<StoredResume[]>([]);
  const [templates, setTemplates] = useState<ResumeTemplate[]>([]);
  const [selectedTemplateId, setSelectedTemplateId] = useState('');
  const [currentId, setCurrentId] = useState<string>();
  const [paidResumeIds, setPaidResumeIds] = useState<string[]>([]);
  const [resumeAccessReady, setResumeAccessReady] = useState(false);
  const [paymentRedirecting, setPaymentRedirecting] = useState(false);
  const [exportAuthorized, setExportAuthorized] = useState(false);
  const [message, setMessage] = useState('');
  const [aiBusy, setAiBusy] = useState('');
  const [jobDescription, setJobDescription] = useState('');
  const [atsReport, setAtsReport] = useState<{ overallScore: number; suggestions: string[] }>();
  const [draggedSection, setDraggedSection] = useState('');
  const t = labels[data.language];
  const steps = ['Basic', 'Experience', 'Skills', 'Optional', 'Review'];

  async function loadResumes() {
    if (!localStorage.getItem('token')) return;
    const [resumeResult, paymentResult, templateResult] = await Promise.all([
      api.get('/resumes', { headers: authHeaders() }),
      api.get('/payments/manual/status', { headers: authHeaders() }),
      api.get('/templates'),
    ]);
    setResumes(resumeResult.data);
    setPaidResumeIds(paymentResult.data
      .filter((payment: ResumePayment) => payment.resumeId && payment.status === 'APPROVED' && payment.accessExpiresAt && new Date(payment.accessExpiresAt) > new Date())
      .map((payment: ResumePayment) => payment.resumeId as string));
    setResumeAccessReady(true);
    setTemplates(templateResult.data);
    const requestedId = new URLSearchParams(window.location.search).get('resumeId');
    const requestedResume = resumeResult.data.find((resume: StoredResume) => resume.id === requestedId);
    if (requestedResume) loadResume(requestedResume);
  }

  useEffect(() => { loadResumes(); }, []);

  useEffect(() => {
    if (!currentId) return;
    const timer = window.setTimeout(async () => {
      await api.put(`/resumes/${currentId}`, { title, templateId: selectedTemplateId || undefined, resumeDataJson: data }, { headers: authHeaders() });
      setMessage('Auto-saved');
    }, 900);
    return () => window.clearTimeout(timer);
  }, [currentId, data, selectedTemplateId, title]);

  function setPersonal(field: keyof ResumeData['personal'], value: string) {
    setData((old) => ({ ...old, personal: { ...old.personal, [field]: value } }));
  }

  function uploadProfileImage(file?: File) {
    if (!file) return;
    if (!file.type.startsWith('image/') || file.size > 1_500_000) {
      setMessage('Choose a JPG, PNG or WebP image smaller than 1.5 MB.');
      return;
    }
    const reader = new FileReader();
    reader.onload = () => setPersonal('profileImage', String(reader.result || ''));
    reader.readAsDataURL(file);
  }

  function updateArray<T extends keyof ResumeData>(key: T, index: number, value: unknown) {
    setData((old) => {
      const items = [...(old[key] as unknown[])];
      items[index] = value;
      return { ...old, [key]: items };
    });
  }

  function removeArray<T extends keyof ResumeData>(key: T, index: number) {
    setData((old) => ({ ...old, [key]: (old[key] as unknown[]).filter((_, i) => i !== index) }));
  }

  async function createResume(e: FormEvent) {
    e.preventDefault();
    const result = await api.post('/resumes', { title, templateId: selectedTemplateId || undefined, resumeDataJson: data }, { headers: authHeaders() });
    setCurrentId(result.data.id);
    setExportAuthorized(false);
    setMessage('Resume created. Auto-save is active.');
    loadResumes();
  }

  async function deleteResume(id: string) {
    await api.delete(`/resumes/${id}`, { headers: authHeaders() });
    if (currentId === id) setCurrentId(undefined);
    loadResumes();
  }

  function loadResume(resume: StoredResume) {
    setCurrentId(resume.id);
    setExportAuthorized(false);
    setTitle(resume.title);
    setSelectedTemplateId(resume.templateId || '');
    setData({ ...emptyResume, ...resume.resumeDataJson });
    setMessage('Resume loaded. Changes will auto-save.');
  }

  function selectTemplate(templateId: string) {
    setSelectedTemplateId(templateId);
    const structure = templates.find((template) => template.id === templateId)?.htmlStructure;
    const style = structure === 'modern' || structure === 'creative' ? structure : 'minimal';
    setData((old) => ({ ...old, design: { ...old.design, template: style } }));
  }

  async function exportPdf() {
    if (!currentId) {
      setMessage('Create or load a saved resume before exporting.');
      return;
    }

    let hasActiveAccess = paidResumeIds.includes(currentId);
    if (!hasActiveAccess) {
      const paymentResult = await api.get('/payments/manual/status', { headers: authHeaders() });
      const activeIds = paymentResult.data
        .filter((payment: ResumePayment) => payment.resumeId && payment.status === 'APPROVED' && payment.accessExpiresAt && new Date(payment.accessExpiresAt) > new Date())
        .map((payment: ResumePayment) => payment.resumeId as string);
      setPaidResumeIds(activeIds);
      hasActiveAccess = activeIds.includes(currentId);
    }

    if (!hasActiveAccess) {
      setPaymentRedirecting(true);
      setMessage('Payment is required for this CV. Opening the payment page...');
      window.setTimeout(() => router.push(`/pricing?resumeId=${encodeURIComponent(currentId)}`), 1200);
      return;
    }

    await api.post(`/resumes/${currentId}/export-authorize`, {}, { headers: authHeaders() });
    setExportAuthorized(true);
    setMessage('PDF download authorized. You can download this CV throughout the 7-day access period.');
    const originalTitle = document.title;
    document.title = title.replace(/[^a-z0-9-_ ]/gi, '').trim() || 'Resume';
    window.onafterprint = () => {
      document.title = originalTitle;
      window.onafterprint = null;
    };
    window.setTimeout(() => window.print(), 150);
  }

  function moveSection(index: number, direction: -1 | 1) {
    const destination = index + direction;
    if (destination < 0 || destination >= data.sectionOrder.length) return;
    const order = [...data.sectionOrder];
    [order[index], order[destination]] = [order[destination], order[index]];
    setData((old) => ({ ...old, sectionOrder: order }));
  }

  function dropSection(target: string) {
    if (!draggedSection || draggedSection === target) return setDraggedSection('');
    const order = data.sectionOrder.filter((section) => section !== draggedSection);
    order.splice(order.indexOf(target), 0, draggedSection);
    setData((old) => ({ ...old, sectionOrder: order }));
    setDraggedSection('');
  }

  async function generateSummary() {
    const jobRole = data.experiences[0]?.position || 'Professional';
    setAiBusy('summary');
    try {
      const response = await api.post('/ai/generate-summary', {
        jobRole,
        years: data.experiences.length ? String(Math.max(1, data.experiences.length * 2)) : '0',
        skills: data.skills.technical || data.skills.soft || 'communication and problem solving',
        language: data.language,
      }, { headers: authHeaders() });
      setData((old) => ({ ...old, summary: response.data.summary }));
      setMessage('Free local assistant generated a summary. Review it before saving.');
    } finally {
      setAiBusy('');
    }
  }

  async function enhanceAchievement(index: number) {
    const experience = data.experiences[index];
    setAiBusy(`bullet-${index}`);
    try {
      const response = await api.post('/ai/enhance-bullet', {
        bullet: experience.achievements || experience.responsibilities,
        jobRole: experience.position,
      }, { headers: authHeaders() });
      updateArray('experiences', index, { ...experience, achievements: response.data.bullet });
      setMessage('Achievement enhanced. Keep only claims that are true.');
    } finally {
      setAiBusy('');
    }
  }

  async function recommendSkills() {
    const jobRole = data.experiences[0]?.position || title;
    setAiBusy('skills');
    try {
      const response = await api.post('/ai/recommend-skills', {
        jobRole,
        currentSkills: data.skills.technical,
      }, { headers: authHeaders() });
      const suggested = (response.data.skills as string[]).join(', ');
      setData((old) => ({ ...old, skills: { ...old.skills, technical: [old.skills.technical, suggested].filter(Boolean).join(', ') } }));
      setMessage('Missing skill suggestions added. Remove anything you do not actually know.');
    } finally {
      setAiBusy('');
    }
  }

  async function runAtsCheck() {
    if (!jobDescription.trim()) return setMessage('Paste a job description before running ATS analysis.');
    setAiBusy('ats');
    try {
      const response = await api.post('/ai/ats-check', {
        resumeId: currentId,
        resumeText: resumeToText(data),
        jobDescription,
      }, { headers: authHeaders() });
      setAtsReport(response.data.scoreReport);
      setMessage('ATS analysis complete and saved to this resume.');
    } finally {
      setAiBusy('');
    }
  }

  const previewStyle = useMemo(() => ({
    fontSize: `${data.design.fontSize}px`,
    color: '#172033',
    fontFamily: data.design.font === 'serif' ? 'Georgia, serif' : data.design.font === 'mono' ? 'monospace' : 'Helvetica, sans-serif',
    gap: `${data.design.spacing}px`,
  }), [data.design]);

  function previewSection(section: string) {
    const heading = <h3 className="mb-2 border-b pb-1 font-bold uppercase" style={{ color: data.design.themeColor }}>{t[section as keyof typeof t]}</h3>;
    if (section === 'summary' && data.summary) return <section key={section}>{heading}<p>{data.summary}</p></section>;
    if (section === 'experience' && data.experiences.length) return <section key={section}>{heading}{data.experiences.map((x, i) => <div key={i} className="mb-3"><b>{x.position} · {x.company}</b><p className="text-xs">{x.startDate} – {x.current ? 'Present' : x.endDate}</p><p>{x.responsibilities}</p><p>{x.achievements}</p></div>)}</section>;
    if (section === 'education' && data.education.length) return <section key={section}>{heading}{data.education.map((x, i) => <div key={i} className="mb-2"><b>{x.degree} in {x.subject}</b><p>{x.institute} · {x.startYear}–{x.endYear} · GPA {x.gpa}</p></div>)}</section>;
    if (section === 'skills') return <section key={section}>{heading}<p><b>Technical:</b> {data.skills.technical}</p><p><b>Soft:</b> {data.skills.soft}</p><p><b>Languages:</b> {data.skills.languages}</p></section>;
    if (section === 'projects' && data.projects.length) return <section key={section}>{heading}{data.projects.map((x, i) => <div key={i} className="mb-2"><b>{x.title}</b><p>{x.description}</p><p>{x.technologies}</p></div>)}</section>;
    if (section === 'certifications' && data.certifications.length) return <section key={section}>{heading}{data.certifications.map((x, i) => <p key={i}>{x.name} · {x.issuer} · {x.date}</p>)}</section>;
    if (section === 'awards' && data.awards) return <section key={section}>{heading}<p>{data.awards}</p></section>;
    return null;
  }

  if (!authReady) return <div className="surface-card h-80 animate-pulse" />;
  return (
    <div className="space-y-7">
      <div className="no-print"><PageHeading eyebrow="Resume workspace" title={currentId ? 'Edit your CV' : 'Create a standout CV'} description="Build freely with live preview, local AI guidance and ATS feedback." actions={<><Badge tone={currentId && paidResumeIds.includes(currentId) ? 'success' : 'warning'}>{currentId && paidResumeIds.includes(currentId) ? 'Download unlocked' : '৳20 per CV download'}</Badge><Button disabled={!resumeAccessReady || paymentRedirecting} onClick={exportPdf}>{paymentRedirecting ? 'Opening payment…' : !resumeAccessReady ? 'Checking access…' : 'Download PDF ↓'}</Button></>} /></div>

      {paymentRedirecting && <div className="no-print rounded-xl border border-amber-300 bg-amber-50 p-4 text-sm text-amber-900"><b>Payment required for this CV.</b> Taking you to the ৳20 payment page...</div>}

      <div className="no-print surface-card grid grid-cols-5 overflow-hidden rounded-2xl p-1.5 text-center">
        {steps.map((label, index) => <button key={label} type="button" className={`relative flex min-h-14 items-center justify-center gap-2 rounded-xl px-2 text-xs font-bold transition sm:text-sm ${step === index ? 'bg-slate-950 text-white shadow-lg dark:bg-white dark:text-slate-950' : index < step ? 'text-emerald-600 hover:bg-emerald-50' : 'text-slate-400 hover:bg-slate-100 hover:text-slate-700 dark:hover:bg-slate-800'}`} onClick={() => setStep(index)}><span className={`grid h-7 w-7 place-items-center rounded-full text-xs ${step === index ? 'bg-white/15' : index < step ? 'bg-emerald-100' : 'bg-slate-100 dark:bg-slate-800'}`}>{index < step ? '✓' : index + 1}</span><span className="hidden sm:block">{label}</span></button>)}
      </div>

      <div className="resume-workspace grid gap-5 lg:grid-cols-[1fr_1.05fr]">
        <form className={`no-print wizard-form wizard-step-${step} space-y-4`} onSubmit={createResume}>
          <Card className="space-y-3">
            <SectionHeading number="01" title="Document & design" description="Choose the look and language of your CV." />
            <Input value={title} onChange={(e) => setTitle(e.target.value)} placeholder="Resume title" />
            <div className="grid grid-cols-2 gap-2">
              <select className="rounded-xl border p-2" value={data.language} onChange={(e) => setData({ ...data, language: e.target.value as 'en' | 'bn' })}><option value="en">English</option><option value="bn">বাংলা</option></select>
              <select className="rounded-xl border p-2" value={selectedTemplateId} onChange={(e) => selectTemplate(e.target.value)}><option value="">Minimal default</option>{templates.map((template) => <option key={template.id} value={template.id}>{template.name}</option>)}</select>
              <select className="rounded-xl border p-2" value={data.design.font} onChange={(e) => setData({ ...data, design: { ...data.design, font: e.target.value as ResumeData['design']['font'] } })}><option value="sans">Sans</option><option value="serif">Serif</option><option value="mono">Mono</option></select>
              <Input type="color" value={data.design.themeColor} onChange={(e) => setData({ ...data, design: { ...data.design, themeColor: e.target.value } })} />
              <Input type="number" min="11" max="20" value={data.design.fontSize} onChange={(e) => setData({ ...data, design: { ...data.design, fontSize: Number(e.target.value) } })} />
              <Input type="number" min="8" max="32" value={data.design.spacing} onChange={(e) => setData({ ...data, design: { ...data.design, spacing: Number(e.target.value) } })} />
            </div>
            {templates.length > 0 && <p className="text-xs text-slate-500">All templates are available free while building; payment is required only to download each CV.</p>}
          </Card>

          <Card className="space-y-3"><SectionHeading number="02" title="Personal information" description="Your contact details appear at the top of the CV." />{Object.entries(data.personal).filter(([key]) => key !== 'profileImage').map(([key, value]) => <Input key={key} value={value} onChange={(e) => setPersonal(key as keyof ResumeData['personal'], e.target.value)} placeholder={key.replace(/([A-Z])/g, ' $1')} />)}<label className="block rounded-xl border border-dashed border-slate-300 bg-slate-50/60 p-4 text-sm dark:border-slate-700 dark:bg-slate-900/50"><span className="mb-2 block font-semibold">Profile image <span className="font-normal text-slate-400">(optional, max 1.5 MB)</span></span><input accept="image/png,image/jpeg,image/webp" type="file" onChange={(event) => uploadProfileImage(event.target.files?.[0])} />{data.personal.profileImage && <button type="button" className="ml-3 font-bold text-red-600" onClick={() => setPersonal('profileImage', '')}>Remove</button>}</label></Card>

          <Card className="space-y-3"><div className="flex flex-wrap items-start justify-between gap-3"><SectionHeading number="03" title="Professional summary" description="A concise introduction tailored to your target role." /><Button variant="secondary" type="button" disabled={Boolean(aiBusy)} onClick={generateSummary}>{aiBusy === 'summary' ? 'Generating…' : '✦ Generate free summary'}</Button></div><Textarea rows={6} value={data.summary} onChange={(e) => setData({ ...data, summary: e.target.value })} placeholder="Example: Experienced software engineer skilled in building reliable web applications..." /></Card>

          <Card className="space-y-3"><div className="flex justify-between"><h2 className="text-xl font-bold">Experience</h2><Button type="button" onClick={() => setData({ ...data, experiences: [...data.experiences, { company: '', position: '', startDate: '', endDate: '', current: false, responsibilities: '', achievements: '' }] })}>Add</Button></div>{data.experiences.map((x, i) => <Entry key={i} onRemove={() => removeArray('experiences', i)}>{(['company', 'position', 'startDate', 'endDate'] as const).map((field) => <Input key={field} value={x[field] as string} placeholder={field} onChange={(e) => updateArray('experiences', i, { ...x, [field]: e.target.value } as Experience)} />)}<Textarea value={x.responsibilities} placeholder="Responsibilities" onChange={(e) => updateArray('experiences', i, { ...x, responsibilities: e.target.value })} /><Textarea value={x.achievements} placeholder="Achievements" onChange={(e) => updateArray('experiences', i, { ...x, achievements: e.target.value })} /><Button type="button" disabled={Boolean(aiBusy) || (!x.achievements && !x.responsibilities)} onClick={() => enhanceAchievement(i)}>{aiBusy === `bullet-${i}` ? 'Enhancing…' : 'Enhance achievement'}</Button><label className="text-sm"><input type="checkbox" checked={x.current} onChange={(e) => updateArray('experiences', i, { ...x, current: e.target.checked })} /> Current job</label></Entry>)}</Card>

          <Card className="space-y-3"><div className="flex justify-between"><h2 className="text-xl font-bold">Education</h2><Button type="button" onClick={() => setData({ ...data, education: [...data.education, { institute: '', degree: '', subject: '', gpa: '', startYear: '', endYear: '' }] })}>Add</Button></div>{data.education.map((x, i) => <Entry key={i} onRemove={() => removeArray('education', i)}>{(['institute', 'degree', 'subject', 'gpa', 'startYear', 'endYear'] as const).map((field) => <Input key={field} value={x[field]} placeholder={field} onChange={(e) => updateArray('education', i, { ...x, [field]: e.target.value } as Education)} />)}</Entry>)}</Card>

          <Card className="space-y-2"><div className="flex flex-wrap items-center justify-between gap-2"><h2 className="text-xl font-bold">Skills</h2><Button type="button" disabled={Boolean(aiBusy)} onClick={recommendSkills}>{aiBusy === 'skills' ? 'Suggesting…' : 'Suggest missing skills'}</Button></div>{(['technical', 'soft', 'languages'] as const).map((field) => <Input key={field} value={data.skills[field]} placeholder={`${field} skills`} onChange={(e) => setData({ ...data, skills: { ...data.skills, [field]: e.target.value } })} />)}</Card>

          <Card className="space-y-3"><div className="flex justify-between"><h2 className="text-xl font-bold">Projects</h2><Button type="button" onClick={() => setData({ ...data, projects: [...data.projects, { title: '', description: '', technologies: '', githubUrl: '', liveUrl: '' }] })}>Add</Button></div>{data.projects.map((x, i) => <Entry key={i} onRemove={() => removeArray('projects', i)}>{(['title', 'description', 'technologies', 'githubUrl', 'liveUrl'] as const).map((field) => <Input key={field} value={x[field]} placeholder={field} onChange={(e) => updateArray('projects', i, { ...x, [field]: e.target.value } as Project)} />)}</Entry>)}</Card>

          <Card className="space-y-3"><div className="flex justify-between"><h2 className="text-xl font-bold">Certifications</h2><Button type="button" onClick={() => setData({ ...data, certifications: [...data.certifications, { name: '', issuer: '', date: '' }] })}>Add</Button></div>{data.certifications.map((x, i) => <Entry key={i} onRemove={() => removeArray('certifications', i)}>{(['name', 'issuer', 'date'] as const).map((field) => <Input key={field} value={x[field]} placeholder={field} onChange={(e) => updateArray('certifications', i, { ...x, [field]: e.target.value })} />)}</Entry>)}</Card>

          <Card><h2 className="mb-2 text-xl font-bold">Awards</h2><Textarea value={data.awards} onChange={(e) => setData({ ...data, awards: e.target.value })} /></Card>

          <Card className="space-y-4"><div><h2 className="mb-2 text-xl font-bold">Section order</h2><p className="text-xs text-slate-500">Drag sections or use the arrow buttons.</p>{data.sectionOrder.map((section, i) => <div key={section} draggable onDragStart={() => setDraggedSection(section)} onDragOver={(event) => event.preventDefault()} onDrop={() => dropSection(section)} className="flex cursor-move items-center justify-between border-b py-2"><span>⋮⋮ {t[section as keyof typeof t]}</span><div className="flex gap-1"><button type="button" aria-label={`Move ${section} up`} onClick={() => moveSection(i, -1)}>↑</button><button type="button" aria-label={`Move ${section} down`} onClick={() => moveSection(i, 1)}>↓</button></div></div>)}</div><div className="border-t pt-4"><h2 className="text-xl font-bold">Job-specific ATS check</h2><p className="mb-2 text-sm text-slate-500">Paste the target job description. Analysis is free and runs locally.</p><Textarea rows={6} value={jobDescription} onChange={(event) => setJobDescription(event.target.value)} placeholder="Paste job description" /><Button type="button" className="mt-2" disabled={Boolean(aiBusy)} onClick={runAtsCheck}>{aiBusy === 'ats' ? 'Analyzing…' : 'Check and save ATS score'}</Button>{atsReport && <div className="mt-3 rounded-xl bg-blue-50 p-3"><p className="text-2xl font-bold text-brand">ATS score: {atsReport.overallScore}/100</p><ul className="mt-2 list-disc pl-5 text-sm">{atsReport.suggestions.map((suggestion) => <li key={suggestion}>{suggestion}</li>)}</ul></div>}</div></Card>
          <Button type="submit">Create & enable auto-save</Button><p className="text-sm text-green-700">{message}</p>

          <Card><h2 className="mb-2 text-xl font-bold">Saved CVs</h2>{resumes.map((resume) => <div key={resume.id} className="flex justify-between border-b py-2"><button type="button" onClick={() => loadResume(resume)}>{resume.title}</button><button type="button" className="text-red-600" onClick={() => deleteResume(resume.id)}>Delete</button></div>)}</Card>
          <div className="wizard-controls flex justify-between gap-2 pt-2"><Button type="button" className={step === 0 ? 'invisible' : ''} onClick={() => setStep(Math.max(0, step - 1))}>Back</Button>{step < 4 && <Button type="button" onClick={() => setStep(Math.min(4, step + 1))}>Continue</Button>}</div>
        </form>

        <div className="resume-preview-shell sticky-resume-preview overflow-hidden rounded-2xl border border-slate-200 bg-slate-200/70 shadow-2xl shadow-slate-900/10 dark:border-slate-700 dark:bg-slate-900">
          <div className="no-print flex items-center justify-between border-b border-slate-300/70 bg-white/80 px-4 py-3 text-xs dark:border-slate-700 dark:bg-slate-900"><div className="flex items-center gap-3"><span className="flex gap-1.5"><i className="h-2.5 w-2.5 rounded-full bg-red-400" /><i className="h-2.5 w-2.5 rounded-full bg-amber-400" /><i className="h-2.5 w-2.5 rounded-full bg-emerald-400" /></span><b className="text-slate-600 dark:text-slate-300">Live preview</b></div><span className="text-slate-400">A4 document</span></div>
          <div className="overflow-x-auto p-3 sm:p-5"><article className={`resume-preview relative mx-auto flex min-h-[1120px] w-full min-w-[620px] max-w-[794px] flex-col bg-white p-10 shadow-xl template-${data.design.template}`} style={previewStyle}>
          {(!currentId || (!paidResumeIds.includes(currentId) && !exportAuthorized)) && <div className="watermark">Preview · Pay ৳20 for this CV</div>}
          <header className="mb-6 flex items-start gap-4 border-b-4 pb-4" style={{ borderColor: data.design.themeColor }}>{data.personal.profileImage && <img alt={`${data.personal.fullName || 'Candidate'} profile`} className="h-24 w-24 rounded-full object-cover" src={data.personal.profileImage} />}<div><h1 className="text-4xl font-bold" style={{ color: data.design.themeColor }}>{data.personal.fullName || 'Your Name'}</h1><p>{[data.personal.email, data.personal.phone, data.personal.address].filter(Boolean).join(' · ')}</p><p>{[data.personal.linkedinUrl, data.personal.githubUrl, data.personal.portfolioUrl].filter(Boolean).join(' · ')}</p></div></header>
          <div className="flex flex-col" style={{ gap: `${data.design.spacing}px` }}>{data.sectionOrder.map(previewSection)}</div>
          </article></div>
        </div>
      </div>
    </div>
  );
}

function Entry({ children, onRemove }: { children: React.ReactNode; onRemove: () => void }) {
  return <div className="grid gap-3 rounded-2xl border border-slate-200 bg-slate-50/50 p-4 dark:border-slate-700 dark:bg-slate-900/40"><button type="button" className="justify-self-end text-xs font-bold text-red-600" onClick={onRemove}>Remove entry ×</button>{children}</div>;
}

function SectionHeading({ number, title, description }: { number: string; title: string; description: string }) {
  return <div className="flex items-start gap-3"><span className="grid h-9 w-9 shrink-0 place-items-center rounded-xl bg-blue-50 text-xs font-black text-blue-700 dark:bg-blue-950 dark:text-blue-300">{number}</span><div><h2 className="font-display text-xl font-bold">{title}</h2><p className="mt-0.5 text-sm text-slate-500">{description}</p></div></div>;
}
