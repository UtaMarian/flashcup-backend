require("dotenv").config();
require("./config/timezone");

const http = require("http");
const logger = require("./config/logger");
const { startMatchScheduler } = require("./jobs/matchScheduler");
const { startEnergyRegenJob } = require("./jobs/energyJob");
const { startManagerPollJob } = require("./jobs/managerPollJob");
const { startEventsJob } = require("./jobs/eventsJob");
const { startPushRemindersJob } = require("./jobs/pushRemindersJob");
const { GAME_TIMEZONE } = require("./config/timezone");
const { HOLDER } = require("./jobs/jobLock");

// Background-jobs process. Same codebase and image as the API (src/server.js)
// — started with `npm run worker` — so the jobs always run exactly the domain
// code the API was deployed with.
//
// Each job takes a JobLock lease before every tick (src/jobs/jobLock.js), so a
// second instance — an overlapping deploy, an accidental extra replica — just
// skips ticks instead of double-simulating matches or double-granting energy.
logger.info({ holder: HOLDER, timezone: GAME_TIMEZONE }, "Flash Cup worker pornit — rulează joburile de fundal.");
startMatchScheduler();
startEnergyRegenJob();
startManagerPollJob();
startEventsJob();
startPushRemindersJob();

// Minimal HTTP endpoint. The cron jobs need no HTTP, but PaaS platforms that
// only offer a "web service" tier require the process to bind $PORT and
// answer a health check; the admin "system status" card pings it too.
const port = process.env.WORKER_PORT || process.env.PORT;
if (port) {
  http
    .createServer((req, res) => {
      res.writeHead(200, { "content-type": "application/json" });
      res.end(JSON.stringify({ status: "ok", service: "flashcup-workers", uptimeSec: Math.round(process.uptime()) }));
    })
    .listen(port, () => logger.info(`[health] ascultă pe :${port}`));
}
