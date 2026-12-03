import { Injectable, Logger } from '@nestjs/common';
import * as nodemailer from 'nodemailer';
import type { Transporter } from 'nodemailer';
import { appConfig } from '../config/app-config';

/**
 * Sends transactional e-mail through SMTP when SMTP_HOST is configured.
 * Without SMTP the message (including links) is written to the server log so
 * local development and small deployments keep working.
 */
@Injectable()
export class MailService {
  private readonly logger = new Logger(MailService.name);
  private transporter?: Transporter;

  constructor() {
    if (process.env.SMTP_HOST) {
      this.transporter = nodemailer.createTransport({
        host: process.env.SMTP_HOST,
        port: Number(process.env.SMTP_PORT || 587),
        secure: process.env.SMTP_SECURE === 'true',
        auth: process.env.SMTP_USER ? { user: process.env.SMTP_USER, pass: process.env.SMTP_PASS } : undefined,
      });
    }
  }

  get enabled() {
    return Boolean(this.transporter);
  }

  async send(to: string, subject: string, heading: string, paragraphs: string[], action?: { label: string; url: string }) {
    const text = [heading, '', ...paragraphs, ...(action ? ['', `${action.label}: ${action.url}`] : []), '', '— ResumeAI Pro'].join('\n');
    if (!this.transporter) {
      this.logger.log(`[mail disabled] To: ${to} | ${subject}\n${text}`);
      return;
    }
    const html = `<!doctype html><html><body style="margin:0;background:#f4f6fb;font-family:Inter,Segoe UI,Arial,sans-serif;color:#0f172a">
<table width="100%" cellpadding="0" cellspacing="0" style="padding:32px 12px"><tr><td align="center">
<table width="100%" cellpadding="0" cellspacing="0" style="max-width:520px;background:#fff;border-radius:16px;padding:36px;border:1px solid #e2e8f0">
<tr><td style="font-weight:800;font-size:18px;color:#4f46e5;padding-bottom:20px">ResumeAI Pro</td></tr>
<tr><td style="font-size:22px;font-weight:800;padding-bottom:12px">${escapeHtml(heading)}</td></tr>
${paragraphs.map((p) => `<tr><td style="font-size:15px;line-height:1.6;color:#475569;padding-bottom:12px">${escapeHtml(p)}</td></tr>`).join('')}
${action ? `<tr><td style="padding:16px 0 8px"><a href="${action.url}" style="display:inline-block;background:#4f46e5;color:#fff;text-decoration:none;font-weight:700;padding:12px 22px;border-radius:10px">${escapeHtml(action.label)}</a></td></tr>
<tr><td style="font-size:12px;color:#94a3b8;word-break:break-all">${action.url}</td></tr>` : ''}
</table><p style="font-size:12px;color:#94a3b8">${escapeHtml(appConfig.appUrl)}</p></td></tr></table></body></html>`;
    try {
      await this.transporter.sendMail({ from: process.env.MAIL_FROM || 'ResumeAI Pro <no-reply@resumeai.local>', to, subject, text, html });
    } catch (error) {
      this.logger.error(`Failed to send "${subject}" to ${to}`, error instanceof Error ? error.stack : String(error));
    }
  }
}

function escapeHtml(value: string) {
  return value.replace(/[&<>"']/g, (char) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[char] as string);
}
