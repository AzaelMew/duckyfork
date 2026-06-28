const minecraftCommand = require("../../contracts/minecraftCommand.js");
const { fetchReactionImage } = require("../../contracts/reactionImage.js");
const config = require("../../../config.json");

async function getReactionImage() {
  return fetchReactionImage({
    command: "fuckyou",
    url: "https://waifu.it/api/v4/midfing",
    headers: config.minecraft.API.waifu.token ? { Authorization: config.minecraft.API.waifu.token } : undefined,
  });
}

class FuckYouCommand extends minecraftCommand {
  constructor(minecraft) {
    super(minecraft);

    this.name = "fuckyou";
    this.aliases = [];
    this.description = "Replies with `Fuck You!` to the user";
  }

  onCommand(username, message) {
    const target = message.split(" ").slice(1).join(" ");
    getReactionImage().then((url) => {
      this.send(`/gc ${username}: Fuck you ${target}!`);
      this.minecraft.broadcastFuckEmbed({ username, message: `Fuck you ${target}`, url });
    }).catch((error) => {
      this.send(`/gc [ERROR] ${error.message ?? error}`);
    });
  }
}

module.exports = FuckYouCommand;
