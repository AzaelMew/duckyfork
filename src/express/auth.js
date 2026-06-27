function isAuthorized(headers = {}, token) {
  return headers.authorization === token;
}

function redactUrlSecrets(url = "") {
  return url.replace(/([?&](?:key|token|authorization)=)[^&]+/gi, "$1[REDACTED]");
}

module.exports = {
  isAuthorized,
  redactUrlSecrets,
};
