const minecraftCommand = require("../../contracts/minecraftCommand.js");
const { fetchReactionImage } = require("../../contracts/reactionImage.js");
const config = require("../../../config.json");

async function getReactionImage() {
  return fetchReactionImage({
    command: "bonk",
    url: "https://waifu.it/api/v4/bonk",
    headers: config.minecraft.API.waifu.token ? { Authorization: config.minecraft.API.waifu.token } : undefined,
  });
}

class BonkCommand extends minecraftCommand {
  constructor(minecraft) {
    super(minecraft);

    this.name = "bonk";
    this.aliases = [];
    this.description = "Replies with `User bonked target!` to the user";
  }

  onCommand(username, message) {
    const target = message.split(" ").slice(1).join(" ");
    getReactionImage().then((url) => {
      this.send(`/gc ${username} bonked ${target}!`);
      this.minecraft.broadcastFuckEmbed({ username, message: `bonked ${target}`, url });
    }).catch((error) => {
      this.send(`/gc [ERROR] ${error.message ?? error}`);
    });
  }
}

module.exports = BonkCommand;
