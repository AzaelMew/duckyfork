const Logger = require("./Logger.js");
const fs = require("fs");

const DEFAULT_CONFIG_PATH = "config.json";
const DEFAULT_EXAMPLE_CONFIG_PATH = "config.example.json";
const SENSITIVE_KEY_PATTERN = /token|key|secret|password|authorization/i;

function cloneDefault(value) {
  if (Array.isArray(value)) {
    return [...value];
  }

  if (value !== null && typeof value === "object") {
    return { ...value };
  }

  return value;
}

function formatDefaultLogValue(keyPath, value) {
  if (SENSITIVE_KEY_PATTERN.test(keyPath)) {
    return "[REDACTED]";
  }

  return JSON.stringify(value);
}

function applyDefault(target, key, defaultValue, keyPath, onDefault) {
  target[key] = cloneDefault(defaultValue);

  if (onDefault) {
    onDefault(keyPath, target[key]);
  }
}

function mergeDefaults(target, defaults, options = {}, path = []) {
  for (const [key, defaultValue] of Object.entries(defaults)) {
    const keyPath = [...path, key].join(".");

    if (key === "messageFormat" && target[key] && target[key].length <= 2) {
      applyDefault(target, key, defaultValue, keyPath, options.onDefault);
      continue;
    }

    if (target[key] === undefined) {
      applyDefault(target, key, defaultValue, keyPath, options.onDefault);
    }

    if (
      defaultValue !== null &&
      typeof defaultValue === "object" &&
      !Array.isArray(defaultValue)
    ) {
      if (target[key] === null || typeof target[key] !== "object" || Array.isArray(target[key])) {
        applyDefault(target, key, defaultValue, keyPath, options.onDefault);
      }

      mergeDefaults(target[key], defaultValue, options, [...path, key]);
    }
  }

  return target;
}

function readJsonFile(path) {
  return JSON.parse(fs.readFileSync(path));
}

function loadAndUpdateConfig({
  configPath = DEFAULT_CONFIG_PATH,
  exampleConfigPath = DEFAULT_EXAMPLE_CONFIG_PATH,
  logger = Logger,
} = {}) {
  const exampleConfig = readJsonFile(exampleConfigPath);
  const config = readJsonFile(configPath);

  mergeDefaults(config, exampleConfig, {
    onDefault: (keyPath, value) => {
      logger.configUpdateMessage(`${keyPath}: ${formatDefaultLogValue(keyPath, value)}`);
    },
  });

  fs.writeFileSync(configPath, JSON.stringify(config, null, 2));
  return config;
}

const config = process.env.NODE_ENV === "test" ? null : loadAndUpdateConfig();

module.exports = {
  cloneDefault,
  formatDefaultLogValue,
  mergeDefaults,
  loadAndUpdateConfig,
  config,
};
