const minecraftCommand = require("../../contracts/minecraftCommand.js");
const { fetchReactionImage } = require("../../contracts/reactionImage.js");

async function getReactionImage() {
  return fetchReactionImage({
    command: "slowclap",
    url: ['https://api.otakugifs.xyz/gif?reaction=slowclap', 'https://api.otakugifs.xyz/gif?reaction=clap'][Math.round(Math.random())],
    headers: undefined,
  });
}

class SlowClapCommand extends minecraftCommand {
  constructor(minecraft) {
    super(minecraft);

    this.name = "slowclap";
    this.aliases = [];
    this.description = "Replies with User is `Slowclapping`";
  }

  onCommand(username) {
    getReactionImage().then((url) => {
      this.send(`/gc ${username} is slowclapping!`);
      this.minecraft.broadcastFuckEmbed({ username, message: "is slow clapping", url });
    }).catch((error) => {
      this.send(`/gc [ERROR] ${error.message ?? error}`);
    });
  }
}

module.exports = SlowClapCommand;
