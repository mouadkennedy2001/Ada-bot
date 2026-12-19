"use strict";

const { EventEmitter } = require("events");

const LEVELS = { debug: 10, info: 20, warn: 30, error: 40 };

const REDACTORS = [
  /\b(?:sk|sk-ant|sk-or)-[A-Za-z0-9_-]{8,}\b/gi,
  /\b[A-Za-z0-9_-]{20,}\.[A-Za-z0-9_-]{6,}\.[A-Za-z0-9_-]{20,}\b/g,
  /Bearer\s+[A-Za-z0-9._-]+/gi,
  /("?(?:authorization|api[_-]?key|token|password|secret)"?\s*[:=]\s*)[^\s,;}]+/gi,
];

function sanitizeText(value) {
  if (typeof value !== "string") return value;
  let result = value;
  for (const pattern of REDACTORS) result = result.replace(pattern, (match, prefix) =>
    prefix ? `${prefix}[redacted]` : "[redacted]"
  );
  return result;
}

function sanitizeMeta(meta, depth = 0) {
  if (meta === null || meta === undefined || depth > 4) return meta;
  if (typeof meta === "string") return sanitizeText(meta);
  if (typeof meta !== "object") return meta;
  if (Array.isArray(meta)) return meta.map((item) => sanitizeMeta(item, depth + 1));

  const output = {};
  for (const [key, value] of Object.entries(meta)) {
    if (/token|api[_-]?key|password|secret|authorization/i.test(key)) {
      output[key] = "[redacted]";
    } else {
      output[key] = sanitizeMeta(value, depth + 1);
    }
  }
  return output;
}

class Logger extends EventEmitter {
  constructor(level = "info", maxEntries = 300) {
    super();
    this.level = LEVELS[level] !== undefined ? level : "info";
    this.maxEntries = maxEntries;
    this.buffer = [];
    this.sequence = 0;
  }

  log(level, message, meta = {}) {
    if (LEVELS[level] === undefined || LEVELS[level] < LEVELS[this.level]) return;

    const entry = {
      id: ++this.sequence,
      timestamp: new Date().toISOString(),
      level,
      message: sanitizeText(String(message)),
      meta: sanitizeMeta(meta),
    };

    this.buffer.push(entry);
    if (this.buffer.length > this.maxEntries) this.buffer.shift();

    const suffix = Object.keys(entry.meta).length ? ` ${JSON.stringify(entry.meta)}` : "";
    const line = `[${entry.timestamp}] ${level.toUpperCase().padEnd(5)} ${entry.message}${suffix}`;

    if (level === "error") console.error(line);
    else if (level === "warn") console.warn(line);
    else if (level === "debug") console.debug(line);
    else console.log(line);

    this.emit("entry", entry);
  }

  debug(message, meta) { this.log("debug", message, meta); }
  info(message, meta) { this.log("info", message, meta); }
  warn(message, meta) { this.log("warn", message, meta); }
  error(message, meta) { this.log("error", message, meta); }

  recent(limit = 100, level = null) {
    const filtered = level && LEVELS[level] !== undefined
      ? this.buffer.filter((entry) => entry.level === level)
      : this.buffer;
    return filtered.slice(-Math.min(Math.max(limit, 1), 300)).reverse();
  }
}

module.exports = { Logger, sanitizeText };
