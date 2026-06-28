const config = require("../../../config.json");

function getProfileApiConfig() {
  return config.minecraft?.API?.profileApi || {};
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
