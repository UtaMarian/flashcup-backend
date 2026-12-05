require("dotenv").config();
require("./config/timezone");

const app = require("./app");
const logger = require("./config/logger");

// HTTP API — stateless (JWT, no sessions), safe to scale horizontally.
// Background cron jobs (match simulation, energy regen, manager polls,
// events, push reminders) run from the same codebase in a separate process:
// `npm run worker` (src/worker.js).
const PORT = process.env.PORT || 4001;

app.listen(PORT, () => {
  logger.info(`Flash Cup API rulează pe http://localhost:${PORT}`);
});
