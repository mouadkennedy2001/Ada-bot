"use strict";

const OPENROUTER_URL = "https://openrouter.ai/api/v1/chat/completions";
const MODELS_URL = "https://openrouter.ai/api/v1/models";

class OpenRouterClient {
  constructor({ config, logger, metrics }) {
    this.config = config;
    this.logger = logger;
    this.metrics = metrics;
    this.cachedModels = null;
    this.modelsFetchedAt = 0;
    this.pendingModels = null;
  }

  headers(includeContentType = false) {
    const headers = {
      Authorization: `Bearer ${this.config.openRouterKey}`,
      "HTTP-Referer": this.config.publicUrl || "https://discord.com",
      "X-Title": "Ada AI Discord Bot",
    };
    if (includeContentType) headers["Content-Type"] = "application/json";
    return headers;
  }

  async listModels({ force = false } = {}) {
    const fresh = this.cachedModels && Date.now() - this.modelsFetchedAt < this.config.modelsCacheMs;
    if (!force && fresh) return this.cachedModels;
    if (this.pendingModels) return this.pendingModels;

    this.pendingModels = (async () => {
      const response = await fetch(MODELS_URL, {
        headers: this.headers(),
        signal: AbortSignal.timeout(20000),
      });
      if (!response.ok) throw new Error(`Models API HTTP ${response.status}`);
      const data = await response.json();
      this.cachedModels = Array.isArray(data.data) ? data.data : [];
      this.modelsFetchedAt = Date.now();
      this.logger.debug("Fetched OpenRouter model list", { count: this.cachedModels.length });
      return this.cachedModels;
    })().finally(() => { this.pendingModels = null; });

    return this.pendingModels;
  }

  async listFreeModels() {
    try {
      const models = await this.listModels();
      return models
        .filter((model) => {
          const prompt = Number(model?.pricing?.prompt ?? 1);
          const completion = Number(model?.pricing?.completion ?? 1);
          return model?.id?.endsWith(":free") && prompt === 0 && completion === 0;
        })
        .map((model) => model.id)
        .filter((id) => id !== this.config.primaryModel)
        .slice(0, 12);
    } catch (error) {
      this.logger.warn("Could not fetch free models", { error: error.message });
      return (this.cachedModels || [])
        .filter((model) => model?.id?.endsWith(":free"))
        .map((model) => model.id)
        .filter((id) => id !== this.config.primaryModel)
        .slice(0, 12);
    }
  }

  async resolveModels(preferredModel = null) {
    const free = await this.listFreeModels();
    const candidates = [preferredModel, this.config.primaryModel, ...free];
    if (this.config.allowPaidFallback) candidates.push("openrouter/auto");
    return [...new Set(candidates.filter(Boolean))];
  }

  async chat({ messages, model }) {
    const startedAt = Date.now();
    const response = await fetch(OPENROUTER_URL, {
      method: "POST",
      headers: this.headers(true),
      body: JSON.stringify({
        model,
        messages,
        temperature: 0.7,
        max_tokens: 1200,
      }),
      signal: AbortSignal.timeout(this.config.requestTimeoutMs),
    });

    const data = await response.json().catch(() => ({}));
    if (!response.ok) {
      const detail = data?.error?.message || `OpenRouter HTTP ${response.status}`;
      const error = new Error(detail);
      error.status = response.status;
      throw error;
    }

    const answer = data?.choices?.[0]?.message?.content;
    if (typeof answer !== "string" || !answer.trim()) {
      throw new Error("The model returned an empty response.");
    }

    return { answer: answer.trim(), model, latencyMs: Date.now() - startedAt };
  }

  async run(userId, store, { regenerate = false, preferredModel = null } = {}) {
    const entry = store.get(userId);
    const models = await this.resolveModels(preferredModel || entry.model);
    if (regenerate) store.removeLastAssistant(userId);
    let lastError = null;

    for (const model of models) {
      try {
        this.logger.debug("Trying model", { model, userId });
        this.metrics.increment("ai.requests");
        const result = await this.chat({ messages: entry.messages, model });
        this.metrics.observeLatency(result.latencyMs);

        store.addMessage(userId, "assistant", result.answer);
        this.logger.info("Ada answered", { model, userId, latencyMs: result.latencyMs });
        return result;
      } catch (error) {
        lastError = error;
        this.metrics.increment("ai.failures");
        this.logger.warn("Model failed", { model, error: error.message });
        if (error.status === 401 || error.status === 403) break;
      }
    }

    throw lastError || new Error("No AI model is available right now.");
  }

  async ask(userId, store, question, { preferredModel = null } = {}) {
    const clean = String(question || "").trim().slice(0, this.config.maxQuestionLength);
    if (!clean) throw new Error("Please provide a question.");

    store.addMessage(userId, "user", clean);
    store.setLastQuestion(userId, clean);

    try {
      return await this.run(userId, store, { preferredModel });
    } catch (error) {
      // Remove the failed user turn so history stays consistent.
      const entry = store.get(userId);
      if (entry.messages.at(-1)?.role === "user") entry.messages.pop();
      throw error;
    }
  }

  async regenerate(userId, store) {
    const entry = store.get(userId);
    if (!entry.lastQuestion) throw new Error("There is nothing to regenerate yet.");
    return this.run(userId, store, { regenerate: true });
  }
}

module.exports = { OpenRouterClient };
