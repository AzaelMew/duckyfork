const config = require("../../config.json");
const axios = require("axios");

async function getMuseum(profileID, uuid) {
  try {
    const { data } = await axios.get(
      `https://api.hypixel.net/v2/skyblock/museum?key=${config.minecraft.API.hypixelAPIkey}&profile=${profileID}`,
    );

    if (data === undefined || data.success === false) {
      throw new Error("Request to Hypixel API failed. Please try again!");
    }

    return {
      museum: data.members ? data.members[uuid] : null,
      museumData: data.members ? data.members : null,
    };
  } catch (error) {
    throw error instanceof Error ? error : new Error(String(error));
  }
}

module.exports = { getMuseum };
