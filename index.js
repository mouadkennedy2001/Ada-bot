"use strict";

// Entry point. The implementation is split into small modules under src/.
require("./src/app").start().catch((error) => {
  console.error("Fatal startup error:", error);
  process.exit(1);
});
