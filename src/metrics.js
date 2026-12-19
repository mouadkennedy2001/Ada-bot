"use strict";

class Metrics {
  constructor() {
    this.startedAt = Date.now();
    this.counters = new Map();
    this.latencies = [];
    this.timeline = [];
  }

  increment(name, amount = 1) {
    this.counters.set(name, (this.counters.get(name) || 0) + amount);
  }

  observeLatency(ms) {
    if (!Number.isFinite(ms) || ms < 0) return;
    this.latencies.push(Math.round(ms));
    if (this.latencies.length > 500) this.latencies.shift();

    const bucket = Math.floor(Date.now() / 5000);
    const last = this.timeline[this.timeline.length - 1];
    if (!last || last.bucket !== bucket) {
      this.timeline.push({ bucket, requests: 1 });
      if (this.timeline.length > 24) this.timeline.shift();
    } else {
      last.requests += 1;
    }
  }

  count(name) {
    return this.counters.get(name) || 0;
  }

  snapshot() {
    const sorted = [...this.latencies].sort((a, b) => a - b);
    const average = sorted.length
      ? Math.round(sorted.reduce((sum, value) => sum + value, 0) / sorted.length)
      : 0;
    const p95 = sorted.length ? sorted[Math.min(sorted.length - 1, Math.floor(sorted.length * 0.95))] : 0;

    return {
      uptimeSeconds: Math.floor((Date.now() - this.startedAt) / 1000),
      counters: Object.fromEntries(this.counters),
      requests: this.count("ai.requests"),
      failures: this.count("ai.failures"),
      commands: this.count("commands.total"),
      messages: this.count("dm.messages"),
      averageLatencyMs: average,
      p95LatencyMs: p95,
      timeline: this.timeline.map(({ bucket, requests }) => ({ at: bucket * 5000, requests })),
    };
  }
}

module.exports = { Metrics };
