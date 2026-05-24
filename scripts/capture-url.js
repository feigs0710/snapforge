#!/usr/bin/env node

/**
 * capture-url.js - Playwright-based URL screenshot capture tool
 *
 * Usage: node capture-url.js <url> [--output=<path>] [--device=desktop|mobile]
 *
 * Desktop viewport: 1280x832, Mobile: 342x684
 * Waits for networkidle before taking a full-page screenshot.
 */

'use strict';

const { chromium } = require('playwright');
const path = require('path');
const fs = require('fs');
const os = require('os');

// --- Argument parsing ---
function parseArgs(argv) {
  const args = { url: null, output: null, device: 'desktop' };
  const positional = [];

  for (const arg of argv.slice(2)) {
    if (arg.startsWith('--output=')) {
      args.output = arg.slice('--output='.length);
    } else if (arg.startsWith('--device=')) {
      args.device = arg.slice('--device='.length);
    } else if (arg === '--output' || arg === '--device') {
      console.error(`Error: Flag "${arg}" requires a value (use ${arg}=<value>)`);
      process.exit(1);
    } else if (!arg.startsWith('-')) {
      positional.push(arg);
    } else {
      console.error(`Error: Unknown argument "${arg}"`);
      process.exit(1);
    }
  }

  if (positional.length === 0) {
    console.error('Error: <url> is required');
    console.error('Usage: node capture-url.js <url> [--output=<path>] [--device=desktop|mobile]');
    process.exit(1);
  }

  args.url = positional[0];

  if (!['desktop', 'mobile'].includes(args.device)) {
    console.error(`Error: Invalid device "${args.device}". Must be "desktop" or "mobile".`);
    process.exit(1);
  }

  return args;
}

// --- Browser path detection ---
function findChromePath() {
  // 1. Check environment variable
  const envPath = process.env.CHROME_EXECUTABLE_PATH;
  if (envPath) {
    return envPath;
  }

  const platform = os.platform();

  if (platform === 'win32') {
    const programFiles = process.env['ProgramFiles'] || 'C:\\Program Files';
    const programFilesX86 = process.env['ProgramFiles(x86)'] || 'C:\\Program Files (x86)';
    const localAppData = process.env['LOCALAPPDATA'] || '';

    const candidates = [
      path.join(programFiles, 'Google', 'Chrome', 'Application', 'chrome.exe'),
      path.join(programFilesX86, 'Google', 'Chrome', 'Application', 'chrome.exe'),
      path.join(localAppData, 'Google', 'Chrome', 'Application', 'chrome.exe'),
    ];

    for (const candidate of candidates) {
      if (fs.existsSync(candidate)) {
        return candidate;
      }
    }
  } else if (platform === 'darwin') {
    const macPath = '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome';
    if (fs.existsSync(macPath)) {
      return macPath;
    }
  } else {
    const linuxCandidates = [
      '/usr/bin/google-chrome',
      '/usr/bin/google-chrome-stable',
      '/usr/bin/chromium-browser',
      '/usr/bin/chromium',
    ];

    for (const candidate of linuxCandidates) {
      if (fs.existsSync(candidate)) {
        return candidate;
      }
    }
  }

  return null;
}

// --- Viewport config ---
const VIEWPORTS = {
  desktop: { width: 1280, height: 832 },
  mobile: { width: 342, height: 684 },
};

// --- Main ---
async function main() {
  const args = parseArgs(process.argv);

  // Validate URL
  let url;
  try {
    url = new URL(args.url);
  } catch {
    console.error(`Error: Invalid URL "${args.url}"`);
    process.exit(1);
  }

  if (!['http:', 'https:'].includes(url.protocol)) {
    console.error(`Error: URL must use http or https protocol, got "${url.protocol}"`);
    process.exit(1);
  }

  // Determine output path
  let outputPath = args.output;
  if (!outputPath) {
    const timestamp = new Date().toISOString().replace(/[:.]/g, '-');
    const screenshotsDir = path.join(process.cwd(), 'output', 'screenshots');
    fs.mkdirSync(screenshotsDir, { recursive: true });
    outputPath = path.join(screenshotsDir, `${timestamp}.png`);
  } else {
    fs.mkdirSync(path.dirname(outputPath), { recursive: true });
  }

  // Find Chrome
  const executablePath = findChromePath();

  const viewport = VIEWPORTS[args.device];
  if (!viewport) {
    console.error(`Error: Unknown device "${args.device}"`);
    process.exit(1);
  }

  let browser = null;
  try {
    const launchOptions = {
      headless: true,
    };
    if (executablePath) {
      launchOptions.executablePath = executablePath;
    }

    browser = await chromium.launch(launchOptions);
    const context = await browser.newContext({
      viewport,
      deviceScaleFactor: args.device === 'mobile' ? 3 : 1,
    });

    const page = await context.newPage();

    await page.goto(args.url, {
      waitUntil: 'networkidle',
      timeout: 30000,
    });

    await page.screenshot({
      path: outputPath,
      fullPage: true,
    });

    await browser.close();
    browser = null;

    // Output the screenshot path
    console.log(outputPath);
  } catch (err) {
    if (browser) {
      try { await browser.close(); } catch { /* ignore */ }
    }
    console.error(`Error: ${err.message}`);
    process.exit(1);
  }
}

main();
