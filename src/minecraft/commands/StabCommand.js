const minecraftCommand = require("../../contracts/minecraftCommand.js");
const { fetchReactionImage } = require("../../contracts/reactionImage.js");
const config = require("../../../config.json");

async function getReactionImage() {
  return fetchReactionImage({
    command: "stab",
    url: "https://waifu.it/api/v4/stab",
    headers: config.minecraft.API.waifu.token ? { Authorization: config.minecraft.API.waifu.token } : undefined,
  });
}

class StabCommand extends minecraftCommand {
  constructor(minecraft) {
    super(minecraft);

    this.name = "stab";
    this.aliases = [];
    this.description = "Replies with `User has stabbed target!` to the user";
  }

  onCommand(username, message) {
    const target = message.split(" ").slice(1).join(" ");
    getReactionImage().then((url) => {
      this.send(`/gc ${username} has stabbed ${target}!`);
      this.minecraft.broadcastFuckEmbed({ username, message: `Has stabbed ${target}`, url });
    }).catch((error) => {
      this.send(`/gc [ERROR] ${error.message ?? error}`);
    });
  }
}

module.exports = StabCommand;
