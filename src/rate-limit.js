"use strict";

class RateLimiter {
  constructor({ max = 8, windowMs = 60000 } = {}) {
    this.max = max;
    this.windowMs = windowMs;
    this.hits = new Map();
  }

  check(key) {
    const now = Date.now();
    const timestamps = (this.hits.get(key) || []).filter((time) => now - time < this.windowMs);

    if (timestamps.length >= this.max) {
      const retryAfterMs = Math.max(0, this.windowMs - (now - timestamps[0]));
      this.hits.set(key, timestamps);
      return { allowed: false, remaining: 0, retryAfterMs };
    }

    timestamps.push(now);
    this.hits.set(key, timestamps);
    return { allowed: true, remaining: this.max - timestamps.length, retryAfterMs: 0 };
  }

  reset(key) {
    this.hits.delete(key);
  }

  cleanup() {
    const now = Date.now();
    for (const [key, timestamps] of this.hits) {
      const active = timestamps.filter((time) => now - time < this.windowMs);
      if (active.length) this.hits.set(key, active);
      else this.hits.delete(key);
    }
  }
}

module.exports = { RateLimiter };
