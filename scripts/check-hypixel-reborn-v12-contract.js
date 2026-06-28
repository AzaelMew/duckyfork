const hypixel = require("../src/contracts/API/HypixelRebornAPI.js");

const SAMPLE_PLAYER = process.argv[2] || "Plancke";

function typeOf(value) {
  if (Array.isArray(value)) return "array";
  return typeof value;
}

function check(path, value, predicate, detail = "") {
  const ok = predicate(value);
  console.log(`${ok ? "PASS" : "FAIL"} ${path}: ${typeOf(value)}${detail ? ` ${detail}` : ""}`);
  if (!ok) {
    process.exitCode = 1;
  }
}

function withTimeout(label, promise, timeoutMs = 30000) {
  let timeoutId;
  const timeout = new Promise((_, reject) => {
    timeoutId = setTimeout(() => reject(new Error(`${label} timed out after ${timeoutMs}ms`)), timeoutMs);
  });

  return Promise.race([promise, timeout]).finally(() => clearTimeout(timeoutId));
}

async function main() {
  console.log(`hypixel-api-reborn=${require("hypixel-api-reborn/package.json").version}`);
  console.log(`sample=${SAMPLE_PLAYER}`);

  const player = await withTimeout("getPlayer", hypixel.getPlayer(SAMPLE_PLAYER, { guild: true }));
  check("getPlayer().uuid", player.uuid, (v) => typeof v === "string" && v.length > 0, player.uuid ? `len=${player.uuid.length}` : "");
  check("getPlayer().nickname", player.nickname, (v) => typeof v === "string" && v.length > 0, player.nickname || "");
  check("getPlayer().rank", player.rank, (v) => typeof v === "string", player.rank || "");
  check("getPlayer().level", player.level, (v) => v && typeof v === "object");
  check("getPlayer().level.level", player.level?.level, (v) => typeof v === "number" && Number.isFinite(v), String(player.level?.level));
  check("getPlayer().karma", player.karma, (v) => typeof v === "number" && Number.isFinite(v), String(player.karma));
  check("getPlayer().achievements.points", player.achievements?.points, (v) => typeof v === "number" && Number.isFinite(v), String(player.achievements?.points));
  check("getPlayer().socialMedia", player.socialMedia, (v) => v && typeof v === "object");
  check("getPlayer().stats", player.stats, (v) => v && typeof v === "object");
  check("getPlayer().stats.BedWars", player.stats?.BedWars, (v) => v && typeof v === "object");
  check("getPlayer().stats.BedWars.level", player.stats?.BedWars?.level, (v) => typeof v === "number" && Number.isFinite(v), String(player.stats?.BedWars?.level));
  check("getPlayer().stats.BedWars.finals.total", player.stats?.BedWars?.finals?.total, (v) => v && typeof v === "object");
  check("getPlayer().stats.BedWars.beds", player.stats?.BedWars?.beds, (v) => v && typeof v === "object");
  check("getPlayer().stats.SkyWars", player.stats?.SkyWars, (v) => v && typeof v === "object");
  check("getPlayer().stats.SkyWars.kills.total", player.stats?.SkyWars?.kills?.total, (v) => v && typeof v === "object");
  check("getPlayer().stats.UHC", player.stats?.UHC, (v) => v && typeof v === "object");
  check("getPlayer().stats.MegaWalls", player.stats?.MegaWalls, (v) => v && typeof v === "object");
  check("getPlayer().stats.Duels", player.stats?.Duels, (v) => v && typeof v === "object");
  check("getPlayer().stats.WoolGames", player.stats?.WoolGames, (v) => v && typeof v === "object");
  check("getPlayer({guild:true}).guild", player.guild, (v) => v === null || v === undefined || typeof v === "object");

  const rawPlayer = await withTimeout("getPlayer raw", hypixel.getPlayer(SAMPLE_PLAYER, { raw: true }));
  check("getPlayer({raw:true}).data", rawPlayer.data, (v) => v && typeof v === "object");
  check("getPlayer({raw:true}).data.player", rawPlayer.data?.player, (v) => v && typeof v === "object");
  check("getPlayer({raw:true}).data.player.stats.WoolGames", rawPlayer.data?.player?.stats?.WoolGames, (v) => v === undefined || (v && typeof v === "object"));

  const guildByPlayer = await withTimeout("getGuild player", hypixel.getGuild("player", SAMPLE_PLAYER));
  check("getGuild('player').name", guildByPlayer?.name, (v) => typeof v === "string" && v.length > 0, guildByPlayer?.name || "");
  check("getGuild('player').members", guildByPlayer?.members, Array.isArray, `len=${guildByPlayer?.members?.length ?? "n/a"}`);
  check("getGuild('player').totalWeeklyGEXP", guildByPlayer?.totalWeeklyGEXP, (v) => typeof v === "number" && Number.isFinite(v), String(guildByPlayer?.totalWeeklyGEXP));
  if (guildByPlayer?.members?.length) {
    check("getGuild('player').members[0].uuid", guildByPlayer.members[0].uuid, (v) => typeof v === "string" && v.length > 0);
    check("getGuild('player').members[0].rank", guildByPlayer.members[0].rank, (v) => typeof v === "string");
  }

  const guildByName = await withTimeout("getGuild name", hypixel.getGuild("name", guildByPlayer.name));
  check("getGuild('name').name", guildByName?.name, (v) => v === guildByPlayer.name, guildByName?.name || "");
  check("getGuild('name').members", guildByName?.members, Array.isArray, `len=${guildByName?.members?.length ?? "n/a"}`);
}

main()
  .catch((error) => {
    console.error("FAIL contract-check threw:", error && error.stack ? error.stack : error);
    process.exitCode = 1;
  })
  .finally(() => {
    if (typeof hypixel.destroy === "function") {
      hypixel.destroy();
    }
  });
