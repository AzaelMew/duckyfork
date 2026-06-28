const axios = require("axios");
const minecraftCommand = require("../../contracts/minecraftCommand.js");
const { buildProfileApiUrl } = require("../../contracts/API/profileApi.js");
const { rankFromSkyBlockLevel } = require("../../contracts/rankRequirements.js");

async function getStatsFromUsername(username, profile) {
  return getStatsFromUUID(await getUUIDFromUsername(username), profile);
}

async function getUUIDFromUsername(username) {
  if (!(/^[a-zA-Z0-9_]{2,16}$/m.test(username))) {
    throw new Error("Invalid username.");
  }

  const { data } = await axios.get(`https://api.mojang.com/users/profiles/minecraft/${username}`);
  if (!data?.id) {
    throw new Error("Minecraft user not found.");
  }

  return data.id;
}

async function getStatsFromUUID(uuid) {
  const { data } = await axios.get(buildProfileApiUrl(`v2/profiles/${uuid}`));
  const profiles = Array.isArray(data?.data) ? data.data : [];
  const highestLevel = profiles.reduce((highest, profile) => Math.max(highest, Number(profile?.sblevel) || 0), 0);

  return rankFromSkyBlockLevel(highestLevel);
}

class ClaimCommand extends minecraftCommand {
  constructor(minecraft) {
    super(minecraft);

    this.name = "claim";
    this.description = "Claims ranks";
  }

  async onCommand(username, message) {
    try {
      const args = message.split(" ");
      const rank = await getStatsFromUsername(username, args[1]);

      this.send(`/g setrank ${username} ${rank}`);
      setTimeout(() => {
        this.send(`/gc ${username}'s rank has been set to ${rank}! If this is wrong, make sure you're on your main profile, and APIs are on!`);
      }, 1000);
    } catch (error) {
      this.send(`/gc [ERROR] ${error.response?.data?.reason ?? error.message ?? error}`);
    }
  }
}

module.exports = ClaimCommand;
