const minecraftCommand = require("../../contracts/minecraftCommand.js");
const { broadcastAnimalImage, fetchUploadedImageUrl } = require("./animalImageCommand.js");

async function getCatPic() {
  return fetchUploadedImageUrl({
    apiUrl: "https://api.thecatapi.com/v1/images/search",
    extractImageUrl: (data) => data[0].url,
    failureMessage: "Failed to get cat picture",
  });
}

class CatCommand extends minecraftCommand {
  constructor(minecraft) {
    super(minecraft);

    this.name = "cat";
    this.aliases = ["car"];
    this.description = "Gives cat";
  }

  async onCommand(username, message) {
    const cat = await getCatPic();
    broadcastAnimalImage(this, username, cat);
  }
}

module.exports = CatCommand;
