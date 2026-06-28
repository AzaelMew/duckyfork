const { capitalize, formatNumber } = require("../../contracts/helperFunctions.js");
const minecraftCommand = require("../../contracts/minecraftCommand.js");
const hypixel = require("../../contracts/API/HypixelRebornAPI.js");

class BedwarsCommand extends minecraftCommand {
  constructor(minecraft) {
    super(minecraft);

    this.name = "bedwars";
    this.aliases = ["bw", "bws"];
    this.description = "BedWars stats of specified user.";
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
      const msg = this.getArgs(message).map((arg) => arg.replaceAll("/", ""));
      const modes = ["solo", "doubles", "threes", "fours", "4v4"];

      const mode = modes.includes(msg[0]) ? msg[0] : "overall";
      username = modes.includes(msg[0]) ? msg[1] : msg[0] || username;

      const player = await hypixel.getPlayer(username);
      const bedwars = player.stats.BedWars;

      if (["overall", "all"].includes(mode)) {
        this.send(formatBedWarsStats(player.nickname, bedwars, bedwars));
      } else if (mode !== undefined) {
        this.send(formatBedWarsStats(player.nickname, bedwars, getBedWarsMode(bedwars, mode), capitalize(mode)));
      } else {
        this.send("/gc Invalid mode. Valid modes: overall, solo, doubles, threes, fours, 4v4");
      }
    } catch (error) {
      this.send(
        `/gc ${error
          .toString()
          .replace("[hypixel-api-reborn] ", "")
          .replace("For help join our Discord Server https://discord.gg/NSEBNMM", "")
          .replace("Error:", "[ERROR]")}`,
      );
    }
  }
}

function getBedWarsMode(bedwars, mode) {
  return {
    solo: bedwars.eightOne,
    doubles: bedwars.eightTwo,
    threes: bedwars.fourThree,
    fours: bedwars.fourFour,
    "4v4": bedwars.twoFour,
  }[mode];
}

function formatBedWarsStats(nickname, bedwars, modeStats, label = null) {
  const { level } = bedwars;
  const { wins, winLossRatio, winstreak } = modeStats;
  const { kills: finalKills, ratio: finalKDRatio } = modeStats.finals.total;
  const { broken, ratio: bedLossRatio } = modeStats.beds;
  const modeLabel = label ? ` ${label}` : "";
  const winLabel = label ? "Wins" : "W";

  return `/gc [${level}✫] ${nickname}${modeLabel} FK: ${formatNumber(
    finalKills,
  )} FKDR: ${finalKDRatio} ${winLabel}: ${formatNumber(wins)} WLR: ${winLossRatio} BB: ${formatNumber(
    broken,
  )} BLR: ${bedLossRatio} WS: ${winstreak}`;
}

module.exports = BedwarsCommand;
