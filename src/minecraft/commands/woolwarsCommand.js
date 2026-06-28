const minecraftCommand = require("../../contracts/minecraftCommand.js");
const { formatNumber } = require("../../contracts/helperFunctions.js");
const hypixel = require("../../contracts/API/HypixelRebornAPI.js");

class WoolwarsCommand extends minecraftCommand {
  constructor(minecraft) {
    super(minecraft);

    this.name = "woolwars";
    this.aliases = ["ww"];
    this.description = "WoolWars stats of specified user.";
    this.options = [
      {
        name: "username",
        description: "Minecraft username",
        required: false,
      },
    ];
  }

  async onCommand(username, message) {
    try {
      username = this.getArgs(message)[0] || username;

      const player = await hypixel.getPlayer(username);
      const woolGames = player.stats.WoolGames;
      const woolWars = woolGames?.woolWars;

      if (woolWars == undefined) {
        throw new Error("This player has never played WoolWars.");
      }

      const { wins = 0, gamesPlayed = 0, kills = 0, deaths = 0, blocksBroken = 0, woolsPlaced = 0 } = woolWars;
      const level = woolGames.level ?? 0;

      this.send(
        `/gc [${Math.floor(level)}✫] ${username}: W: ${formatNumber(wins ?? 0)} | WLR: ${(wins / gamesPlayed).toFixed(
          2,
        )} | KDR: ${(kills / deaths).toFixed(2)} | BB: ${formatNumber(blocksBroken)} | WP: ${formatNumber(
          woolsPlaced,
        )} | WPP: ${(woolsPlaced / gamesPlayed).toFixed(2)} | WPG: ${(woolsPlaced / blocksBroken).toFixed(2)}`,
      );
    } catch (error) {
      this.send(`/gc [ERROR] ${error}`);
    }
  }
}

module.exports = WoolwarsCommand;
