const minecraftCommand = require("../../contracts/minecraftCommand.js");
const { fetchReactionImage } = require("../../contracts/reactionImage.js");

async function getReactionImage() {
  return fetchReactionImage({
    command: "nom",
    url: "https://api.otakugifs.xyz/gif?reaction=nom",
    headers: undefined,
  });
}

class NomCommand extends minecraftCommand {
  constructor(minecraft) {
    super(minecraft);

    this.name = "nom";
    this.aliases = [];
    this.description = "Replies with User is `nom`ing";
  }

  onCommand(username) {
    getReactionImage().then((url) => {
      this.send(`/gc ${username}: "nom nom nom" `);
      this.minecraft.broadcastFuckEmbed({ username, message: `"nom nom nom"`, url });
    }).catch((error) => {
      this.send(`/gc [ERROR] ${error.message ?? error}`);
    });
  }
}

module.exports = NomCommand;
