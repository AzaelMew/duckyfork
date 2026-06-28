const fs = require("fs/promises");
const axios = require("axios");
const Logger = require("../Logger.js");

const DEFAULT_COOLDOWN_FILE = "lastCalledTime.txt";
const DEFAULT_COOLDOWN_MS = 5000;
const COOLDOWN_MESSAGE = "Please wait 5 seconds before running this command again";

function logReaction(command, message, details = {}) {
  const safeDetails = Object.entries(details)
    .filter(([, value]) => value !== undefined)
    .map(([key, value]) => `${key}=${value}`)
    .join(" ");

  Logger.warnMessage(`[reaction:${command}] ${message}${safeDetails ? ` ${safeDetails}` : ""}`);
}

function describeUrl(url) {
  try {
    const parsed = new URL(url);
    return `${parsed.protocol}//${parsed.hostname}`;
  } catch (error) {
    return "invalid-url";
  }
}

async function readLastCalledTime(filename) {
  try {
    const fileData = await fs.readFile(filename, "utf8");
    return Number.parseInt(fileData, 10) || 0;
  } catch (error) {
    if (error.code === "ENOENT") {
      logReaction("shared", "cooldown file missing; treating command as ready", { file: filename });
      return 0;
    }

    throw error;
  }
}

async function fetchReactionImage({ command, url, headers, cooldownFile = DEFAULT_COOLDOWN_FILE, cooldownMs = DEFAULT_COOLDOWN_MS }) {
  const requestStartedAt = Date.now();
  logReaction(command, "requesting image", { endpoint: describeUrl(url) });

  const response = await axios.get(url, { headers });
  const data = response.data;

  // Log the full raw response so we never have to guess the shape
  console.log(`[reaction:${command}] raw response:`, JSON.stringify(data));

  // waifu.it v4 returns the URL as a plain string; otakugifs returns { url: "..." }
  const imageUrl = typeof data === "string" ? data : data?.url;
  const keys = data && typeof data === "object" ? Object.keys(data).join(",") : typeof data;

  logReaction(command, "api response received", {
    status: response.status,
    keys,
    hasUrl: Boolean(imageUrl),
  });

  const lastRunTime = await readLastCalledTime(cooldownFile);
  const elapsed = requestStartedAt - lastRunTime;

  if (elapsed < cooldownMs) {
    logReaction(command, "cooldown active", {
      elapsedMs: elapsed,
      remainingMs: cooldownMs - elapsed,
    });
    return COOLDOWN_MESSAGE;
  }

  await fs.writeFile(cooldownFile, requestStartedAt.toString());

  if (!imageUrl) {
    logReaction(command, "missing image url", { keys });
    throw new Error("Invalid data format or no image URL found");
  }

  logReaction(command, "image url selected", { imageHost: describeUrl(imageUrl) });
  return imageUrl;
}

module.exports = {
  fetchReactionImage,
};
