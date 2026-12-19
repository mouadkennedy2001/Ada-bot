"use strict";

const fs = require("fs");
const path = require("path");

class ConversationStore {
  constructor({ systemPrompt, maxHistory = 12, ttlMs = 86400000, persistPath = null, logger = null }) {
    this.systemPrompt = systemPrompt;
    this.maxHistory = maxHistory;
    this.ttlMs = ttlMs;
    this.persistPath = persistPath;
    this.logger = logger;
    this.items = new Map();
    this.saveTimer = null;

    if (this.persistPath) this.load();

    this.cleanupTimer = setInterval(() => this.cleanup(), 10 * 60 * 1000);
    this.cleanupTimer.unref();
  }

  createEntry() {
    return {
      messages: [{ role: "system", content: this.systemPrompt }],
      model: null,
      lastQuestion: null,
      createdAt: Date.now(),
      updatedAt: Date.now(),
      exchanges: 0,
    };
  }

  get(userId) {
    let entry = this.items.get(userId);
    if (!entry) {
      entry = this.createEntry();
      this.items.set(userId, entry);
    }
    entry.updatedAt = Date.now();
    return entry;
  }

  addMessage(userId, role, content) {
    const entry = this.get(userId);
    entry.messages.push({ role, content });

    // Keep the system prompt at index 0 and only the newest turns.
    if (entry.messages.length > this.maxHistory + 1) {
      entry.messages = [entry.messages[0], ...entry.messages.slice(-this.maxHistory)];
    }

    entry.updatedAt = Date.now();
    if (role === "assistant") entry.exchanges += 1;
    this.scheduleSave();
    return entry;
  }

  removeLastAssistant(userId) {
    const entry = this.get(userId);
    for (let index = entry.messages.length - 1; index > 0; index -= 1) {
      if (entry.messages[index].role === "assistant") {
        entry.messages.splice(index, 1);
        this.scheduleSave();
        return true;
      }
    }
    return false;
  }

  setModel(userId, model) {
    this.get(userId).model = model;
    this.scheduleSave();
  }

  setLastQuestion(userId, question) {
    this.get(userId).lastQuestion = question;
    this.scheduleSave();
  }

  reset(userId) {
    this.items.set(userId, this.createEntry());
    this.scheduleSave();
  }

  stats() {
    let messages = 0;
    let exchanges = 0;
    for (const entry of this.items.values()) {
      messages += entry.messages.length - 1;
      exchanges += entry.exchanges;
    }
    return { activeConversations: this.items.size, storedMessages: messages, exchanges };
  }

  cleanup() {
    const cutoff = Date.now() - this.ttlMs;
    let removed = 0;
    for (const [userId, entry] of this.items) {
      if (entry.updatedAt < cutoff) {
        this.items.delete(userId);
        removed += 1;
      }
    }
    if (removed) this.scheduleSave();
  }

  scheduleSave() {
    if (!this.persistPath) return;
    if (this.saveTimer) clearTimeout(this.saveTimer);
    this.saveTimer = setTimeout(() => this.save(), 2000);
    this.saveTimer.unref();
  }

  save() {
    if (!this.persistPath) return;
    try {
      fs.mkdirSync(path.dirname(this.persistPath), { recursive: true });
      const payload = JSON.stringify(Object.fromEntries(this.items), null, 2);
      fs.writeFileSync(this.persistPath, payload, { encoding: "utf8", mode: 0o600 });
    } catch (error) {
      this.logger?.error("Could not persist conversations", { error: error.message });
    }
  }

  load() {
    try {
      if (!fs.existsSync(this.persistPath)) return;
      const parsed = JSON.parse(fs.readFileSync(this.persistPath, "utf8"));
      for (const [userId, entry] of Object.entries(parsed)) {
        if (!Array.isArray(entry.messages)) continue;
        this.items.set(userId, {
          messages: [{ role: "system", content: this.systemPrompt }, ...entry.messages.filter((m) => m.role !== "system")].slice(-(this.maxHistory + 1)),
          model: typeof entry.model === "string" ? entry.model : null,
          lastQuestion: typeof entry.lastQuestion === "string" ? entry.lastQuestion : null,
          createdAt: entry.createdAt || Date.now(),
          updatedAt: entry.updatedAt || Date.now(),
          exchanges: entry.exchanges || 0,
        });
      }
      this.logger?.info("Loaded persisted conversations", { count: this.items.size });
    } catch (error) {
      this.logger?.warn("Could not load conversations", { error: error.message });
    }
  }

  close() {
    if (this.saveTimer) clearTimeout(this.saveTimer);
    clearInterval(this.cleanupTimer);
    if (this.persistPath) this.save();
  }
}

module.exports = { ConversationStore };
