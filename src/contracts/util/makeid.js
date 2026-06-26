const crypto = require("crypto");

const CHAR_SET = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789";

/**
 * Generate a random alphanumeric string using crypto.randomBytes
 * (replaces the insecure Math.random-based makeid copies across the codebase)
 * @param {number} length - desired string length
 * @returns {string} random alphanumeric string
 */
function makeid(length) {
  if (typeof length !== "number" || length <= 0) return "";

  const bytes = crypto.randomBytes(length);
  let result = "";
  for (let i = 0; i < length; i++) {
    result += CHAR_SET[bytes[i] % CHAR_SET.length];
  }
  return result;
}

module.exports = { makeid };
