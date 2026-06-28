const minecraftCommand = require("../../contracts/minecraftCommand.js");
const { broadcastAnimalImage, fetchUploadedImageUrl } = require("./animalImageCommand.js");

async function getDogPic() {
  return fetchUploadedImageUrl({
    apiUrl: "https://dog.ceo/api/breeds/image/random",
    extractImageUrl: (data) => data.message,
    failureMessage: "Failed to get dog picture",
  });
}

class DogCommand extends minecraftCommand {
  constructor(minecraft) {
    super(minecraft);

    this.name = "dog";
    this.description = "Gives dog";
  }

  async onCommand(username, message) {
    const dog = await getDogPic();
    broadcastAnimalImage(this, username, dog);
  }
}

module.exports = DogCommand;
