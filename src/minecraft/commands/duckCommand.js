const minecraftCommand = require("../../contracts/minecraftCommand.js");
const { broadcastAnimalImage, fetchUploadedImageUrl } = require("./animalImageCommand.js");

async function getDuckPic() {
  return fetchUploadedImageUrl({
    apiUrl: "https://random-d.uk/api/v2/random",
    extractImageUrl: (data) => data.url,
    failureMessage: "Failed to get duck picture",
  });
}

class DuckCommand extends minecraftCommand {
  constructor(minecraft) {
    super(minecraft);

    this.name = "duck";
    this.aliases = ["ducky", "ducks", "duckysougly", "duckysolucky"];
    this.description = "Random image of a ducks.";
    this.options = [];
  }

  async onCommand(username, message) {
    const duck = await getDuckPic();
    broadcastAnimalImage(this, username, duck);
  }
}

module.exports = DuckCommand;
