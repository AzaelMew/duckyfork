const config = require("../../../config.json");

const DEFAULT_PROFILE_API_CONFIG = {
  baseUrl: "",
  key: "",
};

function getProfileApiConfig() {
  return {
    ...DEFAULT_PROFILE_API_CONFIG,
    ...(config.minecraft?.API?.profileApi || {}),
  };
}

function isProfileApiConfigured() {
  const { baseUrl, key } = getProfileApiConfig();
  return Boolean(baseUrl && key);
}

function buildProfileApiUrl(path) {
  const { baseUrl, key } = getProfileApiConfig();

  if (!baseUrl || !key) {
    throw new Error("Profile API is not configured. Set minecraft.API.profileApi.baseUrl and key.");
  }

  const url = new URL(path, baseUrl.endsWith("/") ? baseUrl : `${baseUrl}/`);
  url.searchParams.set("key", key);
  return url.toString();
}

module.exports = {
  buildProfileApiUrl,
  isProfileApiConfigured,
};
