const minecraftCommand = require("../../contracts/minecraftCommand.js");
const { broadcastAnimalImage, fetchUploadedImageUrl } = require("./animalImageCommand.js");

async function getNekoPic() {
  return fetchUploadedImageUrl({
    apiUrl: "https://nekos.best/api/v2/neko",
    extractImageUrl: (data) => data.results[0].url,
    failureMessage: "Failed to get neko picture",
  });
}

class NekoCommand extends minecraftCommand {
  constructor(minecraft) {
    super(minecraft);

    this.name = "neko";
    this.aliases = ["catgirl"];
    this.description = "Gives catgirl";
  }

  async onCommand(username, message) {
    const neko = await getNekoPic();
    broadcastAnimalImage(this, username, neko);
  }
}

module.exports = NekoCommand;
