"use strict";

const path = require("path");
const express = require("express");
const { publicCommands } = require("./commands/definitions");
const { RateLimiter } = require("./rate-limit");
const { demoAnswer } = require("./demo");
const { sanitizeText } = require("./logger");

function createServer(ctx) {
  const app = express();
  const publicDir = path.join(__dirname, "..", "public");
  const demoLimiter = new RateLimiter({ max: 15, windowMs: 60000 });
  const streamClients = new Set();

  app.disable("x-powered-by");
  app.use(express.json({ limit: "16kb" }));
  app.use((_req, res, next) => {
    res.set("X-Content-Type-Options", "nosniff");
    res.set("X-Frame-Options", "SAMEORIGIN");
    res.set("Referrer-Policy", "strict-origin-when-cross-origin");
    res.set("Permissions-Policy", "camera=(), microphone=(), geolocation=()");
    next();
  });
  app.use(express.static(publicDir, { extensions: ["html"], index: "index.html" }));

  ctx.logger.on("entry", (entry) => {
    const payload = `data: ${JSON.stringify(entry)}\n\n`;
    for (const res of streamClients) res.write(payload);
  });

  app.get("/health", (_req, res) => {
    res.status(200).json({
      ok: true,
      status: ctx.config.demoMode ? "demo" : ctx.client?.isReady() ? "online" : "connecting",
      uptimeSeconds: Math.floor(process.uptime()),
    });
  });

  app.get("/api/status", (_req, res) => {
    const ready = Boolean(ctx.client?.isReady());
    const guilds = ready ? ctx.client.guilds.cache : null;
    const snapshot = ctx.metrics.snapshot();
    const conversations = ctx.store.stats();

    res.set("Cache-Control", "no-store");
    res.json({
      name: "Ada AI",
      version: ctx.config.version,
      developer: ctx.config.developer,
      developerFullName: ctx.config.developerFullName,
      repoUrl: ctx.config.repoUrl,
      status: ctx.config.demoMode ? "demo" : ready ? "online" : "connecting",
      uptimeSeconds: Math.floor(process.uptime()),
      processUptimeSeconds: snapshot.uptimeSeconds,
      serverCount: guilds ? guilds.size : 0,
      memberCount: guilds ? guilds.reduce((total, guild) => total + (guild.memberCount || 0), 0) : 0,
      latencyMs: ctx.client?.ws?.ping >= 0 ? ctx.client.ws.ping : null,
      model: ctx.config.primaryModel,
      requests: snapshot.requests,
      failures: snapshot.failures,
      averageLatencyMs: snapshot.averageLatencyMs,
      activeConversations: conversations.activeConversations,
      demoMode: ctx.config.demoMode,
      updatedAt: new Date().toISOString(),
    });
  });

  app.get("/api/metrics", (_req, res) => {
    res.set("Cache-Control", "no-store");
    res.json({ ...ctx.metrics.snapshot(), conversations: ctx.store.stats() });
  });

  app.get("/api/commands", (_req, res) => {
    res.json({ version: ctx.config.version, commands: publicCommands });
  });

  app.get("/api/models", async (_req, res) => {
    try {
      const free = await ctx.ai.listFreeModels();
      res.json({
        primary: ctx.config.primaryModel,
        free,
        paidFallback: ctx.config.allowPaidFallback,
        cached: Boolean(ctx.ai.cachedModels),
        cachedAt: ctx.ai.modelsFetchedAt ? new Date(ctx.ai.modelsFetchedAt).toISOString() : null,
      });
    } catch (error) {
      res.status(502).json({ error: sanitizeText(error.message) });
    }
  });

  app.get("/api/logs", (req, res) => {
    const limit = Math.min(Math.max(Number.parseInt(req.query.limit, 10) || 100, 1), 300);
    const level = typeof req.query.level === "string" ? req.query.level : null;
    res.set("Cache-Control", "no-store");
    res.json({ entries: ctx.logger.recent(limit, level) });
  });

  app.get("/api/logs/stream", (req, res) => {
    res.set({
      "Content-Type": "text/event-stream",
      "Cache-Control": "no-cache, no-transform",
      Connection: "keep-alive",
      "X-Accel-Buffering": "no",
    });
    res.flushHeaders?.();
    res.write(": connected\n\n");
    streamClients.add(res);

    const heartbeat = setInterval(() => res.write(": ping\n\n"), 15000);
    req.on("close", () => {
      clearInterval(heartbeat);
      streamClients.delete(res);
    });
  });

  app.post("/api/demo/ask", (req, res) => {
    const ip = req.ip || req.socket.remoteAddress || "unknown";
    const limit = demoLimiter.check(ip);
    if (!limit.allowed) {
      return res.status(429).json({ error: "Too many demo requests. Please wait a moment." });
    }

    const question = typeof req.body?.question === "string" ? req.body.question.slice(0, 2000) : "";
    if (!question.trim()) return res.status(400).json({ error: "Please provide a question." });

    res.json({ answer: demoAnswer(question), model: "demo", demo: true });
  });

  app.use("/api", (_req, res) => res.status(404).json({ error: "Not found" }));

  app.get("*", (_req, res) => res.sendFile(path.join(publicDir, "index.html")));

  return app;
}

module.exports = { createServer };
