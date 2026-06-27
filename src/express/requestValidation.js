const RAW_COMMAND_ROUTES = new Set(["command", "override"]);
const PASSTHROUGH_ROUTES = new Set(["message", "mutechat", "patchnotes"]);
const REQUIRED_FIELDS_BY_ROUTE = {
  command: ["message"],
  mute: ["username", "duration"],
  override: ["message"],
  setrank: ["username", "rank"],
};

function getRouteName(path = "") {
  return path
    .replace(/^\/api\/?/, "")
    .replace(/^\//, "")
    .split("/")[0];
}

function missing(requiredFields, body = {}) {
  return requiredFields.some(field => !body[field]);
}

function getRequiredFields(routeName) {
  if (PASSTHROUGH_ROUTES.has(routeName)) {
    return [];
  }

  return REQUIRED_FIELDS_BY_ROUTE[routeName] || ["username"];
}

function validateRequestBody({ path, body, allowRawCommands }) {
  const routeName = getRouteName(path);

  if (RAW_COMMAND_ROUTES.has(routeName) && allowRawCommands !== true) {
    return {
      valid: false,
      status: 403,
      body: {
        success: false,
        reason: "Raw command execution is disabled",
      },
    };
  }

  const requiredFields = getRequiredFields(routeName);

  if (missing(requiredFields, body)) {
    return {
      valid: false,
      status: 400,
      body: {
        success: false,
        reason: "Malformed Body",
      },
    };
  }

  return { valid: true };
}

module.exports = {
  getRequiredFields,
  getRouteName,
  missing,
  validateRequestBody,
};
