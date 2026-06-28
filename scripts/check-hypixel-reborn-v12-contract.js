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
  check("getPlayer().level", player.level, (v) => typeof v === "number" && Number.isFinite(v), String(player.level));
  check("getPlayer().karma", player.karma, (v) => typeof v === "number" && Number.isFinite(v), String(player.karma));
  check("getPlayer().achievementPoints", player.achievementPoints, (v) => typeof v === "number" && Number.isFinite(v), String(player.achievementPoints));
  check("getPlayer().socialMedia", player.socialMedia, (v) => v && typeof v === "object");
  check("getPlayer().stats", player.stats, (v) => v && typeof v === "object");
  check("getPlayer().stats.bedwars", player.stats?.bedwars, (v) => v && typeof v === "object");
  check("getPlayer().stats.bedwars.level", player.stats?.bedwars?.level, (v) => typeof v === "number" && Number.isFinite(v), String(player.stats?.bedwars?.level));
  check("getPlayer().stats.bedwars.beds", player.stats?.bedwars?.beds, (v) => v && typeof v === "object");
  check("getPlayer().stats.skywars", player.stats?.skywars, (v) => v && typeof v === "object");
  check("getPlayer().stats.uhc", player.stats?.uhc, (v) => v && typeof v === "object");
  check("getPlayer().stats.megawalls", player.stats?.megawalls, (v) => v && typeof v === "object");
  check("getPlayer({guild:true}).guild", player.guild, (v) => v === null || v === undefined || typeof v === "object");

  const rawPlayer = await withTimeout("getPlayer raw", hypixel.getPlayer(SAMPLE_PLAYER, { raw: true }));
  check("getPlayer({raw:true}).player", rawPlayer.player, (v) => v && typeof v === "object");
  check("getPlayer({raw:true}).player.stats.WoolGames", rawPlayer.player?.stats?.WoolGames, (v) => v === undefined || (v && typeof v === "object"));

  const guildByPlayer = await withTimeout("getGuild player", hypixel.getGuild("player", SAMPLE_PLAYER));
  check("getGuild('player').name", guildByPlayer?.name, (v) => typeof v === "string" && v.length > 0, guildByPlayer?.name || "");
  check("getGuild('player').members", guildByPlayer?.members, Array.isArray, `len=${guildByPlayer?.members?.length ?? "n/a"}`);
  if (guildByPlayer?.members?.length) {
    check("getGuild('player').members[0].uuid", guildByPlayer.members[0].uuid, (v) => typeof v === "string" && v.length > 0);
    check("getGuild('player').members[0].rank", guildByPlayer.members[0].rank, (v) => typeof v === "string");
  }

  const guildByName = await withTimeout("getGuild name", hypixel.getGuild("name", guildByPlayer.name));
  check("getGuild('name').name", guildByName?.name, (v) => v === guildByPlayer.name, guildByName?.name || "");
  check("getGuild('name').members", guildByName?.members, Array.isArray, `len=${guildByName?.members?.length ?? "n/a"}`);
}

main().finally(() => {
  if (typeof hypixel.destroy === "function") {
    hypixel.destroy();
  }
}).catch((error) => {
  console.error("FAIL contract-check threw:", error && error.stack ? error.stack : error);
  process.exit(1);
});
