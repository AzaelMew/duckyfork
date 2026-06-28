const HypixelAPIReborn = require("hypixel-api-reborn");
const config = require("../../../config.json");

const hypixel = new HypixelAPIReborn.Client(config.minecraft.API.hypixelAPIkey, {
  cache: true,
  checkForUpdates: false,
});

const originalGetPlayer = hypixel.getPlayer.bind(hypixel);

function number(value, fallback = 0) {
  return typeof value === "number" && Number.isFinite(value) ? value : fallback;
}

function addRatioAliases(target, ratioName, aliasName) {
  if (!target || target[aliasName] !== undefined) return;
  target[aliasName] = number(target[ratioName]);
}

function addKillDeathAliases(target) {
  if (!target) return;
  if (target.kills?.total) {
    target.kills = number(target.kills.total.kills);
  }
  if (target.deaths?.total) {
    target.deaths = number(target.deaths.total.deaths);
  }
}

function normalizeBedWarsMode(mode) {
  if (!mode) return;
  mode.finalKills = number(mode.finals?.total?.kills ?? mode.finalKills);
  mode.finalDeaths = number(mode.finals?.total?.deaths ?? mode.finalDeaths);
  mode.finalKDRatio = number(mode.finals?.total?.ratio ?? mode.finalKDRatio);
  mode.kills = number(mode.kills?.total?.kills ?? mode.kills);
  mode.deaths = number(mode.kills?.total?.deaths ?? mode.deaths);
  addRatioAliases(mode, "winLossRatio", "WLRatio");
  if (mode.beds) {
    addRatioAliases(mode.beds, "ratio", "BLRatio");
  }
}

function normalizeBedWars(bedWars) {
  if (!bedWars) return;
  normalizeBedWarsMode(bedWars);
  bedWars.playedGames = number(bedWars.gamesPlayed ?? bedWars.playedGames);
  bedWars.solo = bedWars.eightOne ?? bedWars.solo;
  bedWars.doubles = bedWars.eightTwo ?? bedWars.doubles;
  bedWars.threes = bedWars.fourThree ?? bedWars.threes;
  bedWars.fours = bedWars.fourFour ?? bedWars.fours;
  bedWars["4v4"] = bedWars.twoFour ?? bedWars["4v4"];
  [bedWars.solo, bedWars.doubles, bedWars.threes, bedWars.fours, bedWars["4v4"]].forEach(normalizeBedWarsMode);
}

function normalizeSkyWars(skyWars) {
  if (!skyWars) return;
  addKillDeathAliases(skyWars);
}

function normalizeMegaWalls(megaWalls) {
  if (!megaWalls) return;
  megaWalls.KDRatio = number(megaWalls.KDR ?? megaWalls.KDRatio);
  megaWalls.WLRatio = number(megaWalls.WLR ?? megaWalls.WLRatio);
  megaWalls.finalKDRatio = number(megaWalls.FKDR ?? megaWalls.finalKDRatio);
}

function normalizeStats(stats) {
  if (!stats) return stats;
  stats.bedwars = stats.bedwars ?? stats.BedWars;
  stats.skywars = stats.skywars ?? stats.SkyWars;
  stats.uhc = stats.uhc ?? stats.UHC;
  stats.megawalls = stats.megawalls ?? stats.MegaWalls;
  stats.duels = stats.duels ?? stats.Duels;
  stats.woolgames = stats.woolgames ?? stats.WoolGames;

  normalizeBedWars(stats.bedwars);
  normalizeSkyWars(stats.skywars);
  normalizeMegaWalls(stats.megawalls);

  return stats;
}

function normalizePlayer(player) {
  if (!player || player.isRaw?.()) {
    return player;
  }

  if (player.level && typeof player.level === "object") {
    player.levelProgress = player.level;
    player.level = number(player.level.level);
  }

  if (player.achievementPoints === undefined) {
    player.achievementPoints = number(player.achievements?.points);
  }

  normalizeStats(player.stats);
  return player;
}

hypixel.getPlayer = async (query, options) => {
  const player = await originalGetPlayer(query, options);
  if (options?.raw === true && player?.player) {
    return player;
  }
  if (options?.raw === true) {
    return { ...player, player: player?.data?.player ?? player?.data };
  }
  return normalizePlayer(player);
};

module.exports = hypixel;
