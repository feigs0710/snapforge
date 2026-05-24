#!/usr/bin/env node

/**
 * design-system.js - Design system CRUD tool with local JSON persistence
 *
 * Usage:
 *   node design-system.js list
 *   node design-system.js create --name="My Design" --content="<tokens>"
 *   node design-system.js get --id=<id>
 *   node design-system.js update --id=<id> --name="..." --content="..."
 *   node design-system.js delete --id=<id>
 *
 * Storage: ~/.snapforge/design-systems.json
 * Zero external dependencies.
 */

'use strict';

const fs = require('fs');
const path = require('path');
const os = require('os');
const crypto = require('crypto');

// --- Storage path ---
const STORAGE_DIR = path.join(os.homedir(), '.snapforge');
const STORAGE_FILE = path.join(STORAGE_DIR, 'design-systems.json');

// --- UUID v4 generation ---
function generateUuid() {
  return crypto.randomUUID();
}

// --- Storage operations ---
function loadStore() {
  if (!fs.existsSync(STORAGE_FILE)) {
    return [];
  }
  try {
    const data = fs.readFileSync(STORAGE_FILE, 'utf-8');
    return JSON.parse(data);
  } catch (err) {
    console.error(`Warning: Failed to parse storage file, starting fresh. (${err.message})`);
    return [];
  }
}

function saveStore(items) {
  fs.mkdirSync(STORAGE_DIR, { recursive: true });
  fs.writeFileSync(STORAGE_FILE, JSON.stringify(items, null, 2), 'utf-8');
}

// --- Argument parsing ---
function parseArgs(argv) {
  const args = { command: null, name: null, content: null, id: null };
  const positional = [];

  for (const arg of argv.slice(2)) {
    if (arg.startsWith('--name=')) {
      args.name = arg.slice('--name='.length);
    } else if (arg.startsWith('--content=')) {
      args.content = arg.slice('--content='.length);
    } else if (arg.startsWith('--id=')) {
      args.id = arg.slice('--id='.length);
    } else if (arg === '--name' || arg === '--content' || arg === '--id') {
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
    console.error('Error: Command is required (list|create|get|update|delete)');
    process.exit(1);
  }

  args.command = positional[0];
  return args;
}

// --- Command handlers ---
function cmdList() {
  const items = loadStore();
  console.log(JSON.stringify(items, null, 2));
}

function cmdCreate(args) {
  if (!args.name) {
    console.error('Error: --name is required for create command');
    process.exit(1);
  }
  if (!args.content) {
    console.error('Error: --content is required for create command');
    process.exit(1);
  }

  const items = loadStore();
  const now = new Date().toISOString();
  const newItem = {
    id: generateUuid(),
    name: args.name,
    content: args.content,
    createdAt: now,
    updatedAt: now,
  };

  items.push(newItem);
  saveStore(items);
  console.log(JSON.stringify(newItem, null, 2));
}

function cmdGet(args) {
  if (!args.id) {
    console.error('Error: --id is required for get command');
    process.exit(1);
  }

  const items = loadStore();
  const item = items.find((i) => i.id === args.id);

  if (!item) {
    console.error(`Error: Design system with id "${args.id}" not found`);
    process.exit(1);
  }

  console.log(JSON.stringify(item, null, 2));
}

function cmdUpdate(args) {
  if (!args.id) {
    console.error('Error: --id is required for update command');
    process.exit(1);
  }

  const items = loadStore();
  const index = items.findIndex((i) => i.id === args.id);

  if (index === -1) {
    console.error(`Error: Design system with id "${args.id}" not found`);
    process.exit(1);
  }

  if (args.name !== null) {
    items[index].name = args.name;
  }
  if (args.content !== null) {
    items[index].content = args.content;
  }
  items[index].updatedAt = new Date().toISOString();

  saveStore(items);
  console.log(JSON.stringify(items[index], null, 2));
}

function cmdDelete(args) {
  if (!args.id) {
    console.error('Error: --id is required for delete command');
    process.exit(1);
  }

  const items = loadStore();
  const index = items.findIndex((i) => i.id === args.id);

  if (index === -1) {
    console.error(`Error: Design system with id "${args.id}" not found`);
    process.exit(1);
  }

  const deleted = items.splice(index, 1)[0];
  saveStore(items);
  console.log(JSON.stringify(deleted, null, 2));
}

// --- Main ---
function main() {
  const args = parseArgs(process.argv);

  const commands = {
    list: cmdList,
    create: cmdCreate,
    get: cmdGet,
    update: cmdUpdate,
    delete: cmdDelete,
  };

  const handler = commands[args.command];
  if (!handler) {
    console.error(`Error: Unknown command "${args.command}". Valid commands: list, create, get, update, delete`);
    process.exit(1);
  }

  handler(args);
}

main();
