const predicates = require("../src/minecraft/handlers/messagePredicates.js");

describe("message predicates", () => {
  it("detects guild messages", () => {
    expect(predicates.isGuildMessage("Guild > Player: hello")).toBe(true);
    expect(predicates.isGuildMessage("Party > Player: hello")).toBe(false);
  });

  it("detects officer messages", () => {
    expect(predicates.isOfficerMessage("Officer > Player: secret")).toBe(true);
    expect(predicates.isOfficerMessage("Guild > Player: not officer")).toBe(false);
  });

  it("detects login/logout", () => {
    expect(predicates.isLoginMessage("Guild > Player joined.")).toBe(true);
    expect(predicates.isLogoutMessage("Guild > Player left.")).toBe(true);
    expect(predicates.isLoginMessage("Guild > Player: joined.")).toBe(false);
  });

  it("detects join/leave/kick", () => {
    expect(predicates.isJoinMessage("Player joined the guild!")).toBe(true);
    expect(predicates.isLeaveMessage("Player left the guild!")).toBe(true);
    expect(predicates.isKickMessage("Player was kicked from the guild by Admin")).toBe(true);
  });

  it("detects promotion/demotion", () => {
    expect(predicates.isPromotionMessage("Player was promoted from Member to Officer")).toBe(true);
    expect(predicates.isDemotionMessage("Player was demoted from Officer to Member")).toBe(true);
  });

  it("detects blacklist messages", () => {
    expect(predicates.isBlacklistMessage("Added Player to your ignore list.")).toBe(true);
    expect(predicates.isBlacklistRemovedMessage("Removed Player from your ignore list.")).toBe(true);
    expect(predicates.isAlreadyBlacklistedMessage("You've already ignored that player! /ignore remove Player to unignore them!")).toBe(true);
  });

  it("detects no-permission messages", () => {
    expect(predicates.isNoPermission("You must be the Guild Master to use that command!")).toBe(true);
    expect(predicates.isNoPermission("You do not have permission to kick people from the guild!")).toBe(true);
    expect(predicates.isNoPermission("Guild > Player: You do not have permission")).toBe(false);
  });

  it("detects mute-related messages", () => {
    expect(predicates.isUserMuteMessage("Admin has muted Player for 1d")).toBe(true);
    expect(predicates.isUserUnmuteMessage("Admin has unmuted Player")).toBe(true);
    expect(predicates.isGuildMuteMessage("Admin has muted the guild chat for 1h")).toBe(true);
    expect(predicates.isGuildUnmuteMessage("Admin has unmuted the guild chat!")).toBe(true);
    expect(predicates.isAlreadyMuted("This player is already muted!")).toBe(true);
    expect(predicates.isMuted("Your mute will expire in 1h")).toBe(true);
  });

  it("detects invite messages", () => {
    expect(predicates.isOnlineInvite("You invited Player to your guild. They have 5 minutes to accept.")).toBe(true);
    expect(predicates.isOfflineInvite("You sent an offline invite to Player. They will have 5 minutes to accept once they come online!")).toBe(true);
    expect(predicates.isFailedInvite("Player is already in your guild!")).toBe(true);
    expect(predicates.isFailedInvite("Player is already in another guild!")).toBe(true);
  });

  it("detects misc status messages", () => {
    expect(predicates.isRepeatMessage("You cannot say the same message twice!")).toBe(true);
    expect(predicates.isIncorrectUsage("Invalid usage!")).toBe(true);
    expect(predicates.isTooFast("You are sending commands too fast! Please slow down.")).toBe(true);
    expect(predicates.isPlayerNotFound("Can't find a player by the name of 'xyz'")).toBe(true);
    expect(predicates.isGuildLevelUpMessage("The guild has reached Level 50!")).toBe(true);
    expect(predicates.isBlockedMessage("We blocked your comment for containing a banned phrase.")).toBe(true);
    expect(predicates.isRequestMessage("Player has requested to join the Guild!")).toBe(true);
    expect(predicates.isSetrankFail("I couldn't find a rank by the name of xyz")).toBe(true);
    expect(predicates.isNotInGuild("Player is not in your guild!")).toBe(true);
    expect(predicates.isLobbyJoinMessage("[MVP+] Player joined the lobby!")).toBe(true);
  });

  it("converts Minecraft color codes to hex", () => {
    expect(predicates.minecraftChatColorToHex("0")).toBe("#000000");
    expect(predicates.minecraftChatColorToHex("6")).toBe("#FFAA00");
    expect(predicates.minecraftChatColorToHex("f")).toBe("#FFFFFF");
    expect(predicates.minecraftChatColorToHex("z")).toBe("#FFFFFF");
  });

  it("detects soopy item-sharing messages", () => {
    expect(predicates.isSoopyMessage("<ItemSharing:12345> some item data")).toBeTruthy();
    expect(predicates.isSoopyMessage("regular message")).toBeFalsy();
  });

  it("detects guild quest completion", () => {
    expect(predicates.isGuildQuestCompletion("GUILD QUEST TIER 3 COMPLETED")).toBe(true);
    expect(predicates.isGuildQuestCompletion("Guild > Player: GUILD QUEST TIER 3 COMPLETED")).toBe(false);
  });
});
