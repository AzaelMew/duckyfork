const DiscordCommand = require("../../contracts/DiscordCommand.js");
const { buildImageEmbed } = require("../broadcastFormatting.js");
const { fetchUploadedImageUrl } = require("../../minecraft/commands/animalImageCommand.js");

async function getDuckPic() {
  return fetchUploadedImageUrl({
    apiUrl: "https://random-d.uk/api/v2/random",
    extractImageUrl: (data) => data.url,
    failureMessage: "Failed to get duck picture",
  });
}

class DuckCommand extends DiscordCommand {
  constructor(discord) {
    super(discord);
    this.permission = "all";

    this.name = "duck";
    this.aliases = ["ducky", "ducks", "duckysougly", "duckysolucky"];
    this.description = "Random image of a ducks.";
    this.options = [];
  }

  async onCommand(message) {
    const duck = await getDuckPic();
    message.channel.send({
      embeds: [buildImageEmbed({ username: "Duck", url: duck, footer: "BOT" })],
    });
  }
}

module.exports = DuckCommand;
