const minecraftCommand = require("../../contracts/minecraftCommand.js");
const { fetchReactionImage } = require("../../contracts/reactionImage.js");

async function getReactionImage() {
  return fetchReactionImage({
    command: "slap",
    url: "https://api.otakugifs.xyz/gif?reaction=slap",
    headers: undefined,
  });
}

class SlapCommand extends minecraftCommand {
  constructor(minecraft) {
    super(minecraft);

    this.name = "slap";
    this.aliases = [];
    this.description = "Replies with `User has slapped target!` to the user";
  }

  onCommand(username, message) {
    const target = message.split(" ").slice(1).join(" ");
    getReactionImage().then((url) => {
      this.send(`/gc ${username} has slapped ${target}!`);
      this.minecraft.broadcastFuckEmbed({ username, message: `Has slapped ${target}`, url });
    }).catch((error) => {
      this.send(`/gc [ERROR] ${error.message ?? error}`);
    });
  }
}

module.exports = SlapCommand;
