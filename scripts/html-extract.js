#!/usr/bin/env node

/**
 * html-extract.js - HTML extraction/cleaning tool
 *
 * Extracts clean HTML from AI output by detecting and stripping
 * various wrapper formats (file tags, markdown fences, etc.)
 *
 * Usage:
 *   node html-extract.js <input-file> [--output=<path>]
 *   cat file | node html-extract.js
 *
 * Zero external dependencies.
 */

'use strict';

const fs = require('fs');
const path = require('path');

// --- Argument parsing ---
function parseArgs(argv) {
  const args = { inputFile: null, output: null };
  const positional = [];

  for (const arg of argv.slice(2)) {
    if (arg.startsWith('--output=')) {
      args.output = arg.slice('--output='.length);
    } else if (arg === '--output') {
      console.error('Error: --output requires a value (use --output=<path>)');
      process.exit(1);
    } else if (!arg.startsWith('-')) {
      positional.push(arg);
    } else {
      console.error(`Error: Unknown argument "${arg}"`);
      process.exit(1);
    }
  }

  if (positional.length > 1) {
    console.error('Error: Too many positional arguments. Expected at most one input file.');
    process.exit(1);
  }

  args.inputFile = positional[0] || null;
  return args;
}

// --- Extraction logic ---

/**
 * Priority 1: Detect <file path="...">...</file> wrapper and extract content.
 */
function extractFileWrapper(content) {
  // Match <file path="...">content</file> - support multiline content
  const fileRegex = /<file\s+path=["'][^"']*["']\s*>([\s\S]*?)<\/file>/g;
  const matches = [...content.matchAll(fileRegex)];

  if (matches.length > 0) {
    // Take the last match (most likely the actual output vs example)
    return matches[matches.length - 1][1].trim();
  }

  return null;
}

/**
 * Priority 2: Strip markdown code fences (```html ... ``` or ```...```)
 */
function stripMarkdownFences(content) {
  // Try ```html ... ``` first
  let match = content.match(/```html\s*\n([\s\S]*?)```/);
  if (match) {
    return match[1].trim();
  }

  // Try generic ```...``` fence
  match = content.match(/```\s*\n([\s\S]*?)```/);
  if (match) {
    return match[1].trim();
  }

  return null;
}

/**
 * Priority 3-6: Find complete HTML document, preferring the LAST <html> tag
 * to avoid interference from example code snippets.
 */
function extractHtmlDocument(content) {
  // Find the LAST occurrence of <html (with possible attributes)
  // Use a regex that finds <html or <HTML with possible attributes
  const htmlOpenRegex = /<html[\s>]/gi;
  let lastHtmlStart = -1;
  let match;

  while ((match = htmlOpenRegex.exec(content)) !== null) {
    lastHtmlStart = match.index;
  }

  if (lastHtmlStart === -1) {
    return null;
  }

  // Look for <!DOCTYPE html> before the last <html> tag
  let docStart = lastHtmlStart;
  const beforeHtml = content.substring(Math.max(0, lastHtmlStart - 500), lastHtmlStart);
  const doctypeMatch = beforeHtml.match(/<!DOCTYPE\s+html\s*>/i);
  if (doctypeMatch) {
    docStart = lastHtmlStart - (beforeHtml.length - doctypeMatch.index);
  }

  // Find the matching </html> after the last <html> start
  const afterHtmlStart = content.substring(lastHtmlStart);
  const closeHtmlMatch = afterHtmlStart.match(/<\/html\s*>/i);
  if (closeHtmlMatch) {
    const docEnd = lastHtmlStart + closeHtmlMatch.index + closeHtmlMatch[0].length;
    return content.substring(docStart, docEnd).trim();
  }

  return null;
}

/**
 * Priority 6: Fallback - find <html>...</html> tags (simple match)
 */
function extractHtmlTagsSimple(content) {
  const match = content.match(/<html[\s\S]*?<\/html\s*>/i);
  if (match) {
    return match[0].trim();
  }
  return null;
}

/**
 * Main extraction pipeline
 */
function extractHtml(content) {
  if (!content || content.trim().length === 0) {
    return '';
  }

  // Priority 1: <file path="...">...</file> wrapper
  let result = extractFileWrapper(content);
  if (result) return result;

  // Priority 2: Strip markdown code fences
  result = stripMarkdownFences(content);
  if (result) return result;

  // Priority 3-5: Find complete HTML document (last <html>, with DOCTYPE, matching </html>)
  result = extractHtmlDocument(content);
  if (result) return result;

  // Priority 6: Fallback - simple <html>...</html> match
  result = extractHtmlTagsSimple(content);
  if (result) return result;

  // Priority 7: Final fallback - return original content
  return content.trim();
}

// --- Main ---
function main() {
  const args = parseArgs(process.argv);

  let content;

  if (args.inputFile) {
    // Read from file
    const filePath = path.resolve(args.inputFile);
    if (!fs.existsSync(filePath)) {
      console.error(`Error: File not found "${filePath}"`);
      process.exit(1);
    }
    try {
      content = fs.readFileSync(filePath, 'utf-8');
    } catch (err) {
      console.error(`Error: Failed to read file "${filePath}": ${err.message}`);
      process.exit(1);
    }
  } else {
    // Read from stdin
    if (process.stdin.isTTY) {
      console.error('Error: No input provided. Pipe content via stdin or specify an input file.');
      console.error('Usage: node html-extract.js <input-file> [--output=<path>]');
      console.error('       cat file | node html-extract.js');
      process.exit(1);
    }

    content = fs.readFileSync(0, 'utf-8');
  }

  const extracted = extractHtml(content);

  if (args.output) {
    const outputPath = path.resolve(args.output);
    fs.mkdirSync(path.dirname(outputPath), { recursive: true });
    fs.writeFileSync(outputPath, extracted, 'utf-8');
  } else {
    process.stdout.write(extracted);
  }
}

main();
