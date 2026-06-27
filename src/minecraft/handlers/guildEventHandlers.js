/**
 * Guild event message handlers extracted from ChatHandler.onMessage().
 *
 * Each handler checks a message predicate and, if matched, performs the
 * appropriate broadcast action via the provided minecraft/discord context.
 *
 * Returns true if the message was handled, false otherwise.
 */

const { replaceVariables } = require("../../contracts/helperFunctions.js");
const { EmbedBuilder } = require("discord.js");
const { getUUID } = require("../../contracts/API/mowojangAPI.js");
const { getLatestProfile } = require("../../../API/functions/getLatestProfile.js");
const fs = require("fs");
const config = require("../../../config.json");
const messages = require("../../../messages.json");
const Logger = require("../../Logger.js");
const predicates = require("./messagePredicates.js");

const GREEN = 2067276;
const RED = 15548997;
const YELLOW = 15844367;
const GOLD = 16766720;

const delay = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

function extractUsername(message) {
  return message.replace(/\[(.*?)\]/g, "").trim().split(/ +/g)[0];
}

function extractRank(message) {
  return message.replace(/\[(.*?)\]/g, "").trim().split(" to ").pop().trim();
}

/**
 * Handle guild join request messages (with optional requirement checking).
 */
async function handleRequestMessage(message, ctx) {
  if (!predicates.isRequestMessage(message)) return false;

  const username = replaceAllRanksExport(message);
  const uuid = await getUUID(username);

  if (!config.minecraft.guildRequirements?.enabled) return true;

  const output = await Promise.all([getLatestProfile(uuid)]);
  let newlvl = 0;
  const blacklist = fs.readFileSync("./src/blacklist.txt", "utf-8");

  if (blacklist.includes(uuid)) {
    ctx.bot.chat(`/oc ${username} is blacklisted from the guild, do not accept.`);
    const statsEmbed = new EmbedBuilder()
      .setColor(GREEN)
      .setTitle(`${username} has been blocked from joining the Guild!`)
      .setDescription(`Make sure not to accept this person. They are blacklisted.`)
      .setThumbnail(`https://minotar.net/helm/${username}.png`);
    await ctx.client.channels.cache.get(`${config.discord.channels.officerChannel}`).send({ embeds: [statsEmbed] });
    return true;
  }

  for (let b = 0; b < Object.keys(output[0].profiles).length; b++) {
    const profile = output[0].profiles[b];
    if (newlvl < profile.members[uuid].leveling?.experience) {
      newlvl = profile.members[uuid].leveling?.experience;
    }
  }

  let meetRequirements = false;
  const skyblockLevel = newlvl / 100 ?? 0;

  if (
    skyblockLevel > config.minecraft.guildRequirements.requirements.skyblockLevel &&
    config.minecraft.guildRequirements.requirements.skyblockLevel > 0
  ) {
    meetRequirements = true;
  }

  console.log(
    `/oc [STATCHECK] ${username}${meetRequirements ? "meets" : "doesn't meet"} the requirements. SB Level: ${skyblockLevel.toLocaleString()}`,
  );
  ctx.bot.chat(
    `/oc [STATCHECK] ${username}${meetRequirements ? "meets" : "doesn't meet"} the requirements. SB Level: ${skyblockLevel.toLocaleString()}`,
  );
  await delay(1000);

  if (meetRequirements === true) {
    if (config.minecraft.guildRequirements.autoAccept === true) {
      ctx.bot.chat(`/guild accept ${username}`);
    }

    const statsEmbed = new EmbedBuilder()
      .setColor(GREEN)
      .setTitle(`${username} has requested to join the Guild!`)
      .setDescription(`Skyblock level: ${skyblockLevel.toLocaleString()}`)
      .setThumbnail(`https://minotar.net/helm/${username}.png`);
    await ctx.client.channels.cache.get(`${config.discord.channels.loggingChannel}`).send({ embeds: [statsEmbed] });
  }

  return true;
}

function replaceAllRanksExport(message) {
  const { replaceAllRanks } = require("../../contracts/helperFunctions.js");
  return replaceAllRanks(message.split(" has")[0].replaceAll("-----------------------------------------------------\n", ""));
}

/**
 * Handle login messages.
 */
function handleLoginMessage(message, colouredMessage, ctx) {
  if (!predicates.isLoginMessage(message)) return false;
  if (config.discord.other.joinMessage !== true) return false;

  const username = message.split(">")[1].trim().split("joined.")[0].trim();
  ctx.minecraft.broadcastPlayerToggle({
    fullMessage: colouredMessage,
    username,
    message: replaceVariables(messages.loginMessage, { username }),
    color: GREEN,
    channel: "Guild",
  });
  return true;
}

/**
 * Handle logout messages.
 */
function handleLogoutMessage(message, colouredMessage, ctx) {
  if (!predicates.isLogoutMessage(message)) return false;
  if (config.discord.other.joinMessage !== true) return false;

  const username = message.split(">")[1].trim().split("left.")[0].trim();
  ctx.minecraft.broadcastPlayerToggle({
    fullMessage: colouredMessage,
    username,
    message: replaceVariables(messages.logoutMessage, { username }),
    color: RED,
    channel: "Guild",
  });
  return true;
}

/**
 * Handle guild member join.
 */
async function handleJoinMessage(message, ctx) {
  if (!predicates.isJoinMessage(message)) return false;

  const username = extractUsername(message);
  await delay(1000);
  ctx.bot.chat(`/gc ${replaceVariables(messages.guildJoinMessage, { prefix: config.minecraft.bot.prefix })}`);
  await ctx.updateUser(username);
  ctx.minecraft.broadcastHeadedEmbed({
    message: replaceVariables(messages.joinMessage, { username }),
    title: "Member Joined",
    icon: `https://mc-heads.net/avatar/${username}`,
    color: GREEN,
    channel: "Guild",
  });
  return true;
}

/**
 * Handle guild member leave.
 */
async function handleLeaveMessage(message, ctx) {
  if (!predicates.isLeaveMessage(message)) return false;

  const username = extractUsername(message);
  await ctx.updateUser(username);
  ctx.minecraft.broadcastHeadedEmbed({
    message: replaceVariables(messages.leaveMessage, { username }),
    title: "Member Left",
    icon: `https://mc-heads.net/avatar/${username}`,
    color: RED,
    channel: "Guild",
  });
  return true;
}

/**
 * Handle guild member kick.
 */
async function handleKickMessage(message, ctx) {
  if (!predicates.isKickMessage(message)) return false;

  const username = extractUsername(message);
  await ctx.updateUser(username);
  ctx.minecraft.broadcastHeadedEmbed({
    message: replaceVariables(messages.kickMessage, { username }),
    title: "Member Kicked",
    icon: `https://mc-heads.net/avatar/${username}`,
    color: RED,
    channel: "Guild",
  });
  return true;
}

/**
 * Handle guild member promotion.
 */
async function handlePromotionMessage(message, ctx) {
  if (!predicates.isPromotionMessage(message)) return false;

  const username = extractUsername(message);
  const rank = extractRank(message);
  await ctx.updateUser(username);
  ctx.minecraft.broadcastCleanEmbed({
    message: replaceVariables(messages.promotionMessage, { username, rank }),
    color: GREEN,
    channel: "Guild",
  });
  return true;
}

/**
 * Handle guild member demotion.
 */
async function handleDemotionMessage(message, ctx) {
  if (!predicates.isDemotionMessage(message)) return false;

  const username = extractUsername(message);
  const rank = extractRank(message);
  await ctx.updateUser(username);
  ctx.minecraft.broadcastCleanEmbed({
    message: replaceVariables(messages.demotionMessage, { username, rank }),
    color: RED,
    channel: "Guild",
  });
  return true;
}

/**
 * Handle all simple broadcast-only guild events (no username parsing needed).
 */
function handleSimpleBroadcasts(message, ctx) {
  const simpleHandlers = [
    {
      test: predicates.isCannotMuteMoreThanOneMonth,
      broadcast: () =>
        ctx.minecraft.broadcastCleanEmbed({
          message: messages.cannotMuteMoreThanOneMonthMessage,
          color: RED,
          channel: "Guild",
        }),
    },
    {
      test: predicates.isNoPermission,
      broadcast: () =>
        ctx.minecraft.broadcastCleanEmbed({
          message: messages.noPermissionMessage,
          color: RED,
          channel: "Guild",
        }),
    },
    {
      test: predicates.isIncorrectUsage,
      broadcast: () =>
        ctx.minecraft.broadcastCleanEmbed({
          message: message.split("'").join("`"),
          color: RED,
          channel: "Guild",
        }),
    },
    {
      test: predicates.isSetrankFail,
      broadcast: () =>
        ctx.minecraft.broadcastCleanEmbed({
          message: messages.setrankFailMessage,
          color: RED,
          channel: "Guild",
        }),
    },
    {
      test: predicates.isAlreadyMuted,
      broadcast: () =>
        ctx.minecraft.broadcastCleanEmbed({
          message: messages.alreadyMutedMessage,
          color: RED,
          channel: "Guild",
        }),
    },
    {
      test: predicates.isAlreadyHasRank,
      broadcast: () =>
        ctx.minecraft.broadcastCleanEmbed({
          message: messages.alreadyHasRankMessage,
          color: RED,
          channel: "Guild",
        }),
    },
    {
      test: predicates.isGuildUnmuteMessage,
      broadcast: () =>
        ctx.minecraft.broadcastCleanEmbed({
          message: messages.guildUnmuteMessage,
          color: GREEN,
          channel: "Guild",
        }),
    },
  ];

  for (const handler of simpleHandlers) {
    if (handler.test(message)) {
      handler.broadcast();
      return true;
    }
  }

  return false;
}

/**
 * Handle blocked message notifications.
 */
function handleBlockedMessage(message, ctx) {
  if (!predicates.isBlockedMessage(message)) return false;

  const blockedMsg = message.match(/".+"/g)[0].slice(1, -1);
  ctx.minecraft.broadcastCleanEmbed({
    message: replaceVariables(messages.messageBlockedByHypixel, { message: blockedMsg }),
    color: RED,
    channel: "Guild",
  });
  return true;
}

/**
 * Handle repeat message warning.
 */
function handleRepeatMessage(message, ctx) {
  if (!predicates.isRepeatMessage(message)) return false;

  return ctx.client.channels.cache.get(config.discord.channels.guildChatChannel).send({
    embeds: [{ color: RED, description: messages.repeatMessage }],
  });
}

/**
 * Handle muted notifications.
 */
function handleMutedMessage(message, ctx) {
  if (!predicates.isMuted(message)) return false;

  const formattedMessage = message.split(" ").slice(1).join(" ");
  ctx.minecraft.broadcastHeadedEmbed({
    message: formattedMessage.charAt(0).toUpperCase() + formattedMessage.slice(1),
    title: "Bot is currently muted for a Major Chat infraction.",
    color: RED,
    channel: "Guild",
  });
  return true;
}

/**
 * Handle blacklist add/remove messages.
 */
function handleBlacklistMessages(message, ctx) {
  if (predicates.isAlreadyBlacklistedMessage(message)) {
    ctx.minecraft.broadcastHeadedEmbed({
      message: messages.alreadyBlacklistedMessage,
      title: "Blacklist",
      color: GREEN,
      channel: "Guild",
    });
    return true;
  }

  if (predicates.isBlacklistMessage(message)) {
    const username = message.split(" ")[1];
    ctx.minecraft.broadcastHeadedEmbed({
      message: replaceVariables(messages.blacklistMessage, { username }),
      title: "Blacklist",
      color: GREEN,
      channel: "Guild",
    });
    return true;
  }

  if (predicates.isBlacklistRemovedMessage(message)) {
    const username = message.split(" ")[1];
    ctx.minecraft.broadcastHeadedEmbed({
      message: replaceVariables(messages.blacklistRemoveMessage, { username }),
      title: "Blacklist",
      color: GREEN,
      channel: "Guild",
    });
    return true;
  }

  return false;
}

/**
 * Handle invite messages (online, offline, failed).
 */
function handleInviteMessages(message, ctx) {
  if (predicates.isOnlineInvite(message)) {
    const username = message.replace(/\[(.*?)\]/g, "").trim().split(/ +/g)[2];
    ctx.minecraft.broadcastCleanEmbed({
      message: replaceVariables(messages.onlineInvite, { username }),
      color: GREEN,
      channel: "Guild",
    });
    return true;
  }

  if (predicates.isOfflineInvite(message)) {
    const username = message
      .replace(/\[(.*?)\]/g, "")
      .trim()
      .split(/ +/g)[6]
      .match(/\w+/g)[0];
    ctx.minecraft.broadcastCleanEmbed({
      message: replaceVariables(messages.offlineInvite, { username }),
      color: GREEN,
      channel: "Guild",
    });
    return true;
  }

  if (predicates.isFailedInvite(message)) {
    ctx.minecraft.broadcastCleanEmbed({
      message: message.replace(/\[(.*?)\]/g, "").trim(),
      color: RED,
      channel: "Guild",
    });
    return true;
  }

  return false;
}

/**
 * Handle mute-related messages (guild mute, user mute, user unmute).
 */
function handleMuteMessages(message, ctx) {
  if (predicates.isGuildMuteMessage(message)) {
    const time = message.replace(/\[(.*?)\]/g, "").trim().split(/ +/g)[7];
    ctx.minecraft.broadcastCleanEmbed({
      message: replaceVariables(messages.guildMuteMessage, { time }),
      color: RED,
      channel: "Guild",
    });
    return true;
  }

  if (predicates.isUserMuteMessage(message)) {
    const username = message
      .replace(/\[(.*?)\]/g, "")
      .trim()
      .split(/ +/g)[3]
      .replace(/[^\w]+/g, "");
    const time = message.replace(/\[(.*?)\]/g, "").trim().split(/ +/g)[5];
    ctx.minecraft.broadcastCleanEmbed({
      message: replaceVariables(messages.userMuteMessage, { username, time }),
      color: RED,
      channel: "Guild",
    });
    return true;
  }

  if (predicates.isUserUnmuteMessage(message)) {
    const username = message.replace(/\[(.*?)\]/g, "").trim().split(/ +/g)[3];
    ctx.minecraft.broadcastCleanEmbed({
      message: replaceVariables(messages.userUnmuteMessage, { username }),
      color: GREEN,
      channel: "Guild",
    });
    return true;
  }

  return false;
}

/**
 * Handle player-not-found and lowest-rank messages.
 */
function handlePlayerStatusMessages(message, ctx) {
  if (predicates.isNotInGuild(message)) {
    const username = message.replace(/\[(.*?)\]/g, "").trim().split(" ")[0];
    ctx.minecraft.broadcastCleanEmbed({
      message: replaceVariables(messages.notInGuildMessage, { username }),
      color: RED,
      channel: "Guild",
    });
    return true;
  }

  if (predicates.isLowestRank(message)) {
    const username = message.replace(/\[(.*?)\]/g, "").trim().split(" ")[0];
    ctx.minecraft.broadcastCleanEmbed({
      message: replaceVariables(messages.lowestRankMessage, { username }),
      color: RED,
      channel: "Guild",
    });
    return true;
  }

  return false;
}

/**
 * Handle "sending commands too fast" warning.
 */
function handleTooFastMessage(message, ctx) {
  if (!predicates.isTooFast(message)) return false;
  Logger.warnMessage(message);
  return true;
}

/**
 * Handle player-not-found message.
 */
function handlePlayerNotFoundMessage(message, ctx) {
  if (!predicates.isPlayerNotFound(message)) return false;

  const username = message.split(" ")[8].slice(1, -1);
  ctx.minecraft.broadcastCleanEmbed({
    message: replaceVariables(messages.playerNotFoundMessage, { username }),
    color: RED,
    channel: "Guild",
  });
  return true;
}

/**
 * Handle guild level-up messages.
 */
function handleGuildLevelUpMessage(message, ctx) {
  if (!predicates.isGuildLevelUpMessage(message)) return false;

  const level = message.replace(/\[(.*?)\]/g, "").trim().split(/ +/g)[5];
  ctx.minecraft.broadcastCleanEmbed({
    message: replaceVariables(messages.guildLevelUpMessage, { level }),
    color: GOLD,
    channel: "Guild",
  });
  return true;
}

/**
 * Handle guild quest completion.
 */
function handleGuildQuestCompletion(message, ctx) {
  if (!predicates.isGuildQuestCompletion(message)) return false;

  ctx.minecraft.broadcastHeadedEmbed({
    title: "Guild Quest Completion",
    message,
    color: YELLOW,
    channel: "Guild",
  });
  return true;
}

module.exports = {
  handleRequestMessage,
  handleLoginMessage,
  handleLogoutMessage,
  handleJoinMessage,
  handleLeaveMessage,
  handleKickMessage,
  handlePromotionMessage,
  handleDemotionMessage,
  handleSimpleBroadcasts,
  handleBlockedMessage,
  handleRepeatMessage,
  handleMutedMessage,
  handleBlacklistMessages,
  handleInviteMessages,
  handleMuteMessages,
  handlePlayerStatusMessages,
  handleTooFastMessage,
  handlePlayerNotFoundMessage,
  handleGuildLevelUpMessage,
  handleGuildQuestCompletion,
  extractUsername,
  extractRank,
};
