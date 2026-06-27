/**
 * Pure message predicate functions extracted from ChatHandler.
 * Each function tests whether a Minecraft chat message matches a specific pattern.
 */

function isMessageFromBot(username) {
  return bot.username === username;
}

function isAlreadyBlacklistedMessage(message) {
  return (
    message.includes(`You've already ignored that player! /ignore remove Player to unignore them!`) &&
    !message.includes(":")
  );
}

function isBlacklistRemovedMessage(message) {
  return message.startsWith("Removed") && message.includes("from your ignore list.") && !message.includes(":");
}

function isBlacklistMessage(message) {
  return message.startsWith("Added") && message.includes("to your ignore list.") && !message.includes(":");
}

function isGuildMessage(message) {
  return message.startsWith("Guild >") && message.includes(":");
}

function isOfficerMessage(message) {
  return message.startsWith("Officer >") && message.includes(":");
}

function isGuildQuestCompletion(message) {
  return message.includes("GUILD QUEST TIER ") && message.includes("COMPLETED") && !message.includes(":");
}

function isLoginMessage(message) {
  return message.startsWith("Guild >") && message.endsWith("joined.") && !message.includes(":");
}

function isLogoutMessage(message) {
  return message.startsWith("Guild >") && message.endsWith("left.") && !message.includes(":");
}

function isJoinMessage(message) {
  return message.includes("joined the guild!") && !message.includes(":");
}

function isLeaveMessage(message) {
  return message.includes("left the guild!") && !message.includes(":");
}

function isKickMessage(message) {
  return message.includes("was kicked from the guild by") && !message.includes(":");
}

function isPartyMessage(message) {
  return message.includes("has invited you to join their party!") && !message.includes(":");
}

function isPromotionMessage(message) {
  return message.includes("was promoted from") && !message.includes(":");
}

function isDemotionMessage(message) {
  return message.includes("was demoted from") && !message.includes(":");
}

function isRequestMessage(message) {
  return message.includes("has requested to join the Guild!");
}

function isBlockedMessage(message) {
  return message.includes("We blocked your comment") && !message.includes(":");
}

function isRepeatMessage(message) {
  return message == "You cannot say the same message twice!";
}

function isNoPermission(message) {
  return (
    (message.includes("You must be the Guild Master to use that command!") ||
      message.includes("You do not have permission to use this command!") ||
      message.includes(
        "I'm sorry, but you do not have permission to perform this command. Please contact the server administrators if you believe that this is in error.",
      ) ||
      message.includes("You cannot mute a guild member with a higher guild rank!") ||
      message.includes("You cannot kick this player!") ||
      message.includes("You can only promote up to your own rank!") ||
      message.includes("You cannot mute yourself from the guild!") ||
      message.includes("is the guild master so can't be demoted!") ||
      message.includes("is the guild master so can't be promoted anymore!") ||
      message.includes("You do not have permission to kick people from the guild!")) &&
    !message.includes(":")
  );
}

function isIncorrectUsage(message) {
  return message.includes("Invalid usage!") && !message.includes(":");
}

function isSoopyMessage(message) {
  const regex = /<ItemSharing:(\d+)>/g;
  if (regex.test(message)) {
    return message;
  }
}

function isOnlineInvite(message) {
  return (
    message.includes("You invited") &&
    message.includes("to your guild. They have 5 minutes to accept.") &&
    !message.includes(":")
  );
}

function isOfflineInvite(message) {
  return (
    message.includes("You sent an offline invite to") &&
    message.includes("They will have 5 minutes to accept once they come online!") &&
    !message.includes(":")
  );
}

function isFailedInvite(message) {
  return (
    (message.includes("is already in another guild!") ||
      message.includes("You cannot invite this player to your guild!") ||
      (message.includes("You've already invited") && message.includes("to your guild! Wait for them to accept!")) ||
      message.includes("is already in your guild!")) &&
    !message.includes(":")
  );
}

function isUserMuteMessage(message) {
  return message.includes("has muted") && message.includes("for") && !message.includes(":");
}

function isUserUnmuteMessage(message) {
  return message.includes("has unmuted") && !message.includes(":");
}

function isCannotMuteMoreThanOneMonth(message) {
  return message.includes("You cannot mute someone for more than one month") && !message.includes(":");
}

function isGuildMuteMessage(message) {
  return message.includes("has muted the guild chat for") && !message.includes(":");
}

function isGuildUnmuteMessage(message) {
  return message.includes("has unmuted the guild chat!") && !message.includes(":");
}

function isSetrankFail(message) {
  return message.includes("I couldn't find a rank by the name of ") && !message.includes(":");
}

function isAlreadyMuted(message) {
  return message.includes("This player is already muted!") && !message.includes(":");
}

function isNotInGuild(message) {
  return message.includes(" is not in your guild!") && !message.includes(":");
}

function isLowestRank(message) {
  return message.includes("is already the lowest rank you've created!") && !message.includes(":");
}

function isAlreadyHasRank(message) {
  return message.includes("They already have that rank!") && !message.includes(":");
}

function isLobbyJoinMessage(message) {
  return (message.endsWith(" the lobby!") || message.endsWith(" the lobby! <<<")) && message.includes("[MVP+");
}

function isTooFast(message) {
  return message.includes("You are sending commands too fast! Please slow down.") && !message.includes(":");
}

function isMuted(message) {
  return message.includes("Your mute will expire in") && !message.includes(":");
}

function isPlayerNotFound(message) {
  return message.startsWith(`Can't find a player by the name of`);
}

function isGuildLevelUpMessage(message) {
  return message.includes("The guild has reached Level") && !message.includes(":");
}

const MINECRAFT_COLOR_MAP = {
  "0": "#000000",
  "1": "#0000AA",
  "2": "#00AA00",
  "3": "#00AAAA",
  "4": "#AA0000",
  "5": "#AA00AA",
  "6": "#FFAA00",
  "7": "#AAAAAA",
  "8": "#555555",
  "9": "#5555FF",
  a: "#55FF55",
  b: "#55FFFF",
  c: "#FF5555",
  d: "#FF55FF",
  e: "#FFFF55",
  f: "#FFFFFF",
};

function minecraftChatColorToHex(color) {
  return MINECRAFT_COLOR_MAP[color] || "#FFFFFF";
}

module.exports = {
  isAlreadyBlacklistedMessage,
  isAlreadyHasRank,
  isAlreadyMuted,
  isBlacklistMessage,
  isBlacklistRemovedMessage,
  isBlockedMessage,
  isCannotMuteMoreThanOneMonth,
  isDemotionMessage,
  isFailedInvite,
  isGuildLevelUpMessage,
  isGuildMessage,
  isGuildMuteMessage,
  isGuildQuestCompletion,
  isGuildUnmuteMessage,
  isIncorrectUsage,
  isJoinMessage,
  isKickMessage,
  isLeaveMessage,
  isLobbyJoinMessage,
  isLoginMessage,
  isLogoutMessage,
  isLowestRank,
  isMessageFromBot,
  isMuted,
  isNoPermission,
  isNotInGuild,
  isOfflineInvite,
  isOfficerMessage,
  isOnlineInvite,
  isPartyMessage,
  isPlayerNotFound,
  isPromotionMessage,
  isRepeatMessage,
  isRequestMessage,
  isSetrankFail,
  isSoopyMessage,
  isTooFast,
  isUserMuteMessage,
  isUserUnmuteMessage,
  minecraftChatColorToHex,
  MINECRAFT_COLOR_MAP,
};
