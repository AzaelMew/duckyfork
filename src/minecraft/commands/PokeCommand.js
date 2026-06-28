const minecraftCommand = require("../../contracts/minecraftCommand.js");
const { fetchReactionImage } = require("../../contracts/reactionImage.js");

async function getReactionImage() {
  return fetchReactionImage({
    command: "poke",
    url: "https://api.otakugifs.xyz/gif?reaction=poke",
    headers: undefined,
  });
}

class PokeCommand extends minecraftCommand {
  constructor(minecraft) {
    super(minecraft);

    this.name = "poke";
    this.aliases = [];
    this.description = "User pokes target to summon them";
  }

  onCommand(username, message) {
    const target = message.split(" ").slice(1).join(" ");
    getReactionImage().then((url) => {
      this.send(`/gc ${username} has poked ${target}!`);
      this.minecraft.broadcastFuckEmbed({ username, message: `Has poked ${target}`, url });
    }).catch((error) => {
      this.send(`/gc [ERROR] ${error.message ?? error}`);
    });
  }
}

module.exports = PokeCommand;
