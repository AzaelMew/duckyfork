const minecraftCommand = require("../../contracts/minecraftCommand.js");
const { fetchReactionImage } = require("../../contracts/reactionImage.js");

async function getReactionImage() {
  return fetchReactionImage({
    command: "pat",
    url: "https://api.otakugifs.xyz/gif?reaction=pat",
    headers: undefined,
  });
}

class PatCommand extends minecraftCommand {
  constructor(minecraft) {
    super(minecraft);

    this.name = "pat";
    this.aliases = [];
    this.description = "Replies with `User pat target!` to the user";
  }

  onCommand(username, message) {
    const target = message.split(" ").slice(1).join(" ");
    getReactionImage().then((url) => {
      this.send(`/gc ${username} pat ${target}!`);
      this.minecraft.broadcastFuckEmbed({ username, message: `pat ${target}`, url });
    }).catch((error) => {
      this.send(`/gc [ERROR] ${error.message ?? error}`);
    });
  }
}

module.exports = PatCommand;
