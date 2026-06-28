const axios = require("axios");

const uuidCache = new Map();
const usernameCache = new Map();

function getLookupError(error, fallbackMessage) {
  if (error?.response?.data === "Not found") {
    return new Error(fallbackMessage);
  }

  if (error instanceof Error) {
    return error;
  }

  return new Error(String(error ?? fallbackMessage));
}

async function getUUID(username) {
  try {
    if (uuidCache.has(username)) {
      const data = uuidCache.get(username);

      if (data.last_save + 43200000 > Date.now()) {
        return data.id;
      }
    }

    const { data } = await axios.get(`https://mowojang.matdoes.dev/${username}`);

    if (data.errorMessage || data.id === undefined) {
      throw new Error(data.errorMessage ?? "Invalid username.");
    }

    uuidCache.set(username, {
      last_save: Date.now(),
      id: data.id,
    });

    return data.id;
  } catch (error) {
    throw getLookupError(error, "Invalid username.");
  }
}

async function getUsername(uuid) {
  try {
    if (usernameCache.has(uuid)) {
      const data = usernameCache.get(uuid);

      if (data.last_save + 43200000 > Date.now()) {
        return data.username;
      }
    }

    const { data } = await axios.get(`https://mowojang.matdoes.dev/${uuid}`);
    if (data.errorMessage || data.name === undefined) {
      throw new Error(data.errorMessage ?? "Invalid UUID.");
    }

    const cache = {
      last_save: Date.now(),
      username: data.name,
    };

    usernameCache.set(uuid, cache);

    return data.name;
  } catch (error) {
    throw getLookupError(error, "Invalid UUID.");
  }
}

async function resolveUsernameOrUUID(username) {
  try {
    const { data } = await axios.get(`https://mowojang.matdoes.dev/${username}`);

    return {
      username: data.name,
      uuid: data.id,
    };
  } catch (error) {
    throw getLookupError(error, "Invalid Username Or UUID.");
  }
}

module.exports = { getUUID, getUsername, resolveUsernameOrUUID };
