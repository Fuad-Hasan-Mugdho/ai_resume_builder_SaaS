import { Injectable, Logger, OnModuleDestroy, ServiceUnavailableException } from '@nestjs/common';
import { existsSync } from 'fs';
import type { Browser } from 'puppeteer-core';
import * as puppeteer from 'puppeteer-core';
import { appConfig } from '../config/app-config';

const CANDIDATE_PATHS = [
  process.env.CHROMIUM_PATH,
  '/usr/bin/chromium',
  '/usr/bin/chromium-browser',
  '/usr/bin/google-chrome-stable',
  '/usr/bin/google-chrome',
  '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
].filter(Boolean) as string[];

/**
 * Renders the web app's /print route in headless Chromium and returns an A4 PDF.
 * Text stays selectable, so the PDF is ATS-readable.
 */
@Injectable()
export class PdfService implements OnModuleDestroy {
  private readonly logger = new Logger(PdfService.name);
  private browser?: Promise<Browser>;
  private active = 0;
  private readonly queue: Array<() => void> = [];
  private readonly maxConcurrent = Number(process.env.PDF_CONCURRENCY || 2);

  async render(path: string): Promise<Buffer> {
    await this.acquire();
    const browser = await this.getBrowser();
    const page = await browser.newPage();
    try {
      await page.setViewport({ width: 1240, height: 1754 });
      const response = await page.goto(`${appConfig.printBaseUrl}${path}`, { waitUntil: 'networkidle0', timeout: 30_000 });
      if (!response || !response.ok()) throw new Error(`Print page returned ${response?.status()}`);
      await page.waitForSelector('[data-resume-ready="true"]', { timeout: 15_000 });
      await page.evaluate(async () => { await document.fonts.ready; });
      const pdf = await page.pdf({ format: 'A4', printBackground: true, preferCSSPageSize: true, margin: { top: 0, right: 0, bottom: 0, left: 0 } });
      return Buffer.from(pdf);
    } catch (error) {
      this.logger.error('PDF rendering failed', error instanceof Error ? error.stack : String(error));
      throw new ServiceUnavailableException('Could not generate the PDF right now. Please try again in a minute.');
    } finally {
      await page.close().catch(() => undefined);
      this.release();
    }
  }

  async onModuleDestroy() {
    if (this.browser) await (await this.browser).close().catch(() => undefined);
  }

  private getBrowser() {
    if (!this.browser) {
      const executablePath = CANDIDATE_PATHS.find((candidate) => existsSync(candidate));
      if (!executablePath) throw new ServiceUnavailableException('PDF engine is not installed (set CHROMIUM_PATH).');
      this.browser = puppeteer.launch({
        executablePath,
        headless: true,
        args: ['--no-sandbox', '--disable-setuid-sandbox', '--disable-dev-shm-usage', '--font-render-hinting=none', '--disable-gpu'],
      }).then((browser) => {
        browser.on('disconnected', () => { this.browser = undefined; });
        return browser;
      }).catch((error) => {
        this.browser = undefined;
        throw error;
      });
    }
    return this.browser;
  }

  private acquire() {
    if (this.active < this.maxConcurrent) {
      this.active += 1;
      return Promise.resolve();
    }
    return new Promise<void>((resolve) => this.queue.push(() => { this.active += 1; resolve(); }));
  }

  private release() {
    this.active -= 1;
    this.queue.shift()?.();
  }
}
