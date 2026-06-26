/**
 * Minecraft message-type predicates.
 * Extracted from ChatHandler.js — pure functions that classify
 * incoming Hypixel chat messages by their type.
 *
 * Each function takes a plain-text message string and returns boolean.
 */

function isAlreadyBlacklistedMessage(message) {
  return (
    message.includes("You've already ignored that player! /ignore remove Player to unignore them!") &&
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
  return message.includes("is not in your guild!") && !message.includes(":");
}

function isLowestRank(message) {
  return message.includes("is the lowest rank you cannot demote them!") && !message.includes(":");
}

function isAlreadyHasRank(message) {
  return message.includes("already has that rank!") && !message.includes(":");
}

function isLobbyJoinMessage(message) {
  return (message.startsWith("On Hub:") || message.startsWith("Currently in lobby:")) && !message.includes(":");
}

function isTooFast(message) {
  return message.includes("You are sending commands too fast! Please slow down.") && !message.includes(":");
}

function isMuted(message) {
  return message.includes("Your guild is currently muted!") && !message.includes(":");
}

function isPlayerNotFound(message) {
  return message.includes("Player not found!") && !message.includes(":");
}

function isGuildLevelUpMessage(message) {
  return message.includes("was upgraded to level") && !message.includes(":");
}

module.exports = {
  isAlreadyBlacklistedMessage,
  isBlacklistRemovedMessage,
  isBlacklistMessage,
  isGuildMessage,
  isOfficerMessage,
  isGuildQuestCompletion,
  isLoginMessage,
  isLogoutMessage,
  isJoinMessage,
  isLeaveMessage,
  isKickMessage,
  isPartyMessage,
  isPromotionMessage,
  isDemotionMessage,
  isRequestMessage,
  isBlockedMessage,
  isRepeatMessage,
  isNoPermission,
  isIncorrectUsage,
  isOnlineInvite,
  isOfflineInvite,
  isFailedInvite,
  isUserMuteMessage,
  isUserUnmuteMessage,
  isCannotMuteMoreThanOneMonth,
  isGuildMuteMessage,
  isGuildUnmuteMessage,
  isSetrankFail,
  isAlreadyMuted,
  isNotInGuild,
  isLowestRank,
  isAlreadyHasRank,
  isLobbyJoinMessage,
  isTooFast,
  isMuted,
  isPlayerNotFound,
  isGuildLevelUpMessage,
};
