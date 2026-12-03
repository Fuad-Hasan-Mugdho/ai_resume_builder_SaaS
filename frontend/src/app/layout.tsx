import './globals.css';
import type { Metadata, Viewport } from 'next';
import Script from 'next/script';
import { Toaster } from 'sonner';
import { AuthProvider } from '@/lib/auth';
import { fontVariables } from '@/lib/fonts';

const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || 'http://localhost:3001';

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: { default: 'ResumeAI Pro — AI Resume Builder for Bangladesh', template: '%s · ResumeAI Pro' },
  description: 'Create a professional, ATS-friendly CV in minutes with AI writing help, 6 designer templates, English & Bangla support and instant PDF download.',
  keywords: ['resume builder', 'CV maker Bangladesh', 'ATS resume', 'AI resume', 'Bangla CV', 'cover letter generator'],
  openGraph: { title: 'ResumeAI Pro — AI Resume Builder', description: 'Build an ATS-ready CV in minutes. English & বাংলা.', type: 'website', url: siteUrl, siteName: 'ResumeAI Pro' },
  twitter: { card: 'summary_large_image', title: 'ResumeAI Pro', description: 'Build an ATS-ready CV in minutes.' },
  icons: { icon: '/icon.svg' },
};

export const viewport: Viewport = {
  themeColor: [{ media: '(prefers-color-scheme: light)', color: '#fafafc' }, { media: '(prefers-color-scheme: dark)', color: '#090a14' }],
};

const themeScript = `try{var t=localStorage.getItem('theme');if(t==='dark'||(!t&&matchMedia('(prefers-color-scheme: dark)').matches))document.documentElement.classList.add('dark')}catch(e){}`;

export default function RootLayout({ children }: { children: React.ReactNode }) {
  const gaId = process.env.NEXT_PUBLIC_GA_ID;
  return (
    <html lang="en" suppressHydrationWarning className={fontVariables}>
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeScript }} />
      </head>
      <body className="min-h-screen font-sans">
        <AuthProvider>{children}</AuthProvider>
        <Toaster position="top-center" richColors closeButton toastOptions={{ className: 'font-sans' }} />
        {gaId && (
          <>
            <Script src={`https://www.googletagmanager.com/gtag/js?id=${gaId}`} strategy="afterInteractive" />
            <Script id="ga" strategy="afterInteractive">{`window.dataLayer=window.dataLayer||[];function gtag(){dataLayer.push(arguments)}gtag('js',new Date());gtag('config','${gaId}');`}</Script>
          </>
        )}
      </body>
    </html>
  );
}
