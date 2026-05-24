#!/usr/bin/env node

/**
 * image-prompt-builder.js - Image prompt builder/optimizer for doubao-web
 *
 * Usage:
 *   node image-prompt-builder.js --description="<desc>" [--context="<context>"]
 *     [--ratio=<1:1|16:9|9:16|4:3>] [--style=<realistic|artistic|anime|minimal|retro|futuristic>]
 *
 * Optimization pipeline:
 *   1. Receive image description
 *   2. Add quality enhancement keywords
 *   3. Add style adaptation
 *   4. Add aspect ratio composition hints
 *   5. Smart truncation at sentence boundaries (max 800 characters)
 *
 * Zero external dependencies.
 */

'use strict';

// --- Argument parsing ---
function parseArgs(argv) {
  const args = { description: null, context: null, ratio: null, style: null };

  for (const arg of argv.slice(2)) {
    if (arg.startsWith('--description=')) {
      args.description = arg.slice('--description='.length);
    } else if (arg.startsWith('--context=')) {
      args.context = arg.slice('--context='.length);
    } else if (arg.startsWith('--ratio=')) {
      args.ratio = arg.slice('--ratio='.length);
    } else if (arg.startsWith('--style=')) {
      args.style = arg.slice('--style='.length);
    } else if (['--description', '--context', '--ratio', '--style'].includes(arg)) {
      console.error(`Error: Flag "${arg}" requires a value (use ${arg}=<value>)`);
      process.exit(1);
    } else {
      console.error(`Error: Unknown argument "${arg}"`);
      process.exit(1);
    }
  }

  if (!args.description) {
    console.error('Error: --description is required');
    console.error('Usage: node image-prompt-builder.js --description="<desc>" [--context="<context>"] [--ratio=<1:1|16:9|9:16|4:3>] [--style=<realistic|artistic|anime|minimal|retro|futuristic>]');
    process.exit(1);
  }

  const validRatios = ['1:1', '16:9', '9:16', '4:3'];
  if (args.ratio && !validRatios.includes(args.ratio)) {
    console.error(`Error: Invalid ratio "${args.ratio}". Must be one of: ${validRatios.join(', ')}`);
    process.exit(1);
  }

  const validStyles = ['realistic', 'artistic', 'anime', 'minimal', 'retro', 'futuristic'];
  if (args.style && !validStyles.includes(args.style)) {
    console.error(`Error: Invalid style "${args.style}". Must be one of: ${validStyles.join(', ')}`);
    process.exit(1);
  }

  return args;
}

// --- Style definitions ---
const STYLE_KEYWORDS = {
  realistic: 'photorealistic, natural lighting, realistic textures, lifelike details, DSLR quality',
  artistic: 'artistic composition, painterly style, expressive brushstrokes, creative interpretation, fine art',
  anime: 'anime style, cel shading, vibrant colors, manga-inspired, Japanese animation aesthetic',
  minimal: 'minimalist design, clean lines, simple shapes, negative space, modern aesthetic, understated elegance',
  retro: 'retro aesthetic, vintage color palette, nostalgic feel, classic design elements, aged texture',
  futuristic: 'futuristic design, sci-fi aesthetic, neon accents, advanced technology, cyberpunk elements, holographic',
};

// --- Ratio composition hints ---
const RATIO_HINTS = {
  '1:1': 'centered composition, square frame, balanced layout',
  '16:9': 'wide panoramic view, horizontal scene, cinematic framing, landscape orientation',
  '9:16': 'vertical composition, portrait orientation, tall frame, stacked layout',
  '4:3': 'classic frame, balanced horizontal composition, traditional aspect ratio',
};

// --- Auto-detect style from context/description ---
function autoDetectStyle(description, context) {
  const combined = `${description} ${context || ''}`.toLowerCase();

  const styleSignals = {
    realistic: ['photo', 'real', 'natural', 'camera', 'photograph', 'lifelike', 'realistic'],
    artistic: ['painting', 'artistic', 'creative', 'abstract', 'illustration', 'watercolor', 'oil painting'],
    anime: ['anime', 'manga', 'cartoon', 'kawaii', 'cel-shaded', 'japanese animation'],
    minimal: ['minimal', 'clean', 'simple', 'modern', 'flat', 'minimalist', 'sleek'],
    retro: ['retro', 'vintage', 'nostalgic', 'classic', 'old-school', '70s', '80s', '90s'],
    futuristic: ['futuristic', 'sci-fi', 'cyberpunk', 'neon', 'holographic', 'space', 'tech', 'ai'],
  };

  let bestStyle = null;
  let bestScore = 0;

  for (const [style, signals] of Object.entries(styleSignals)) {
    let score = 0;
    for (const signal of signals) {
      if (combined.includes(signal)) {
        score++;
      }
    }
    if (score > bestScore) {
      bestScore = score;
      bestStyle = style;
    }
  }

  return bestScore > 0 ? bestStyle : 'realistic';
}

// --- Smart truncation at sentence boundaries ---
function smartTruncate(text, maxLength = 800) {
  if (text.length <= maxLength) {
    return text;
  }

  // Try to truncate at a sentence boundary (period, exclamation, question mark)
  const truncated = text.substring(0, maxLength);

  // Find the last sentence-ending punctuation
  const sentenceEnders = ['. ', '! ', '? ', '.\n', '!\n', '?\n'];
  let lastBoundary = -1;

  for (const ender of sentenceEnders) {
    const lastIndex = truncated.lastIndexOf(ender);
    if (lastIndex > lastBoundary) {
      lastBoundary = lastIndex + ender.length - 1; // include the punctuation
    }
  }

  // Also try comma as a softer boundary
  if (lastBoundary === -1) {
    lastBoundary = truncated.lastIndexOf(', ');
  }

  if (lastBoundary > maxLength * 0.5) {
    return truncated.substring(0, lastBoundary + 1).trim();
  }

  // Fallback: truncate at last space
  const lastSpace = truncated.lastIndexOf(' ');
  if (lastSpace > maxLength * 0.5) {
    return truncated.substring(0, lastSpace).trim();
  }

  return truncated.trim();
}

// --- Main optimization pipeline ---
function buildPrompt(args) {
  let prompt = args.description;

  // Step 1: Start with the description (already assigned)

  // Step 2: Add quality enhancement keywords
  const qualityKeywords = 'highly detailed, 8K resolution, sharp focus, masterpiece, professional quality';
  prompt = `${prompt}, ${qualityKeywords}`;

  // Step 3: Add style adaptation
  const effectiveStyle = args.style || autoDetectStyle(args.description, args.context);
  const styleKeywords = STYLE_KEYWORDS[effectiveStyle];
  if (styleKeywords) {
    prompt = `${prompt}, ${styleKeywords}`;
  }

  // Step 4: Add aspect ratio composition hints
  if (args.ratio && RATIO_HINTS[args.ratio]) {
    prompt = `${prompt}, ${RATIO_HINTS[args.ratio]}`;
  }

  // Step 5: Smart truncation at sentence boundaries (max 800 characters)
  prompt = smartTruncate(prompt, 800);

  return prompt;
}

// --- Main ---
function main() {
  const args = parseArgs(process.argv);
  const optimizedPrompt = buildPrompt(args);
  process.stdout.write(optimizedPrompt);
}

main();
