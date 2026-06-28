const fs = require("fs");
const axios = require("axios");
const minecraftCommand = require("../../contracts/minecraftCommand.js");
const { buildProfileApiUrl } = require("../../contracts/API/profileApi.js");

const REQUIREMENTS_FILE = "/srv/Tempest/bridge/level.json";

function getRankRequirements() {
  try {
    const data = JSON.parse(fs.readFileSync(REQUIREMENTS_FILE, "utf8"));
    return {
      legend: Number(data.legend) || Infinity,
      champion: Number(data.champion) || Infinity,
      knight: Number(data.knight) || Infinity,
    };
  } catch (error) {
    return {
      legend: Infinity,
      champion: Infinity,
      knight: Infinity,
    };
  }
}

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

function rankFromSkyBlockLevel(level, uuid) {
  if (uuid === "a7cb7319ac7547f0802116f38dc5ca85") {
    return "champ";
  }

  if (uuid === "6f597f3249d740f290c3991526035a7c") {
    return "ini";
  }

  const { legend, champion, knight } = getRankRequirements();
  if (level >= legend) return "leg";
  if (level >= champion) return "champ";
  if (level >= knight) return "vet";
  return "ini";
}

async function getStatsFromUUID(uuid) {
  const { data } = await axios.get(buildProfileApiUrl(`v2/profiles/${uuid}`));
  const profiles = Array.isArray(data?.data) ? data.data : [];
  const highestLevel = profiles.reduce((highest, profile) => Math.max(highest, Number(profile?.sblevel) || 0), 0);

  return rankFromSkyBlockLevel(highestLevel, uuid);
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

      if (rank === "leg") {
        this.send(`/g setrank ${username} Legend`);
        setTimeout(() => {
          this.send(`/gc ${username}'s rank has been set to Legend! If this is wrong, make sure you're on your main profile, and APIs are on!`);
        }, 1000);
        return;
      }

      if (rank === "champ") {
        this.send(`/g setrank ${username} Champion`);
        setTimeout(() => {
          this.send(`/gc ${username}'s rank has been set to Champion! If this is wrong, make sure you're on your main profile, and APIs are on!`);
        }, 1000);
        return;
      }

      if (rank === "vet") {
        this.send(`/g setrank ${username} Knight`);
        setTimeout(() => {
          this.send(`/gc ${username}'s rank has been set to Knight! If this is wrong, make sure you're on your main profile, and APIs are on!`);
        }, 1000);
        return;
      }

      this.send(`/g setrank ${username} Beginner`);
      setTimeout(() => {
        this.send(`/gc ${username}'s rank has been set to Beginner! If this is wrong, make sure you're on your main profile, and APIs are on!`);
      }, 1000);
    } catch (error) {
      this.send(`/gc [ERROR] ${error.response?.data?.reason ?? error.message ?? error}`);
    }
  }
}

module.exports = ClaimCommand;
