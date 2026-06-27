const { describe, it, expect } = require("@jest/globals");

jest.mock("canvas", () => ({
  registerFont: jest.fn(),
  createCanvas: jest.fn(() => ({
    width: 1,
    height: 1,
    getContext: () => ({ font: "", fillStyle: "", measureText: () => ({ width: 10 }), fillRect: jest.fn(), fillText: jest.fn() }),
    toBuffer: () => Buffer.from(""),
  })),
}));
jest.mock("imgur-anonymous-uploader", () => jest.fn().mockImplementation(() => ({ uploadBuffer: jest.fn().mockResolvedValue({ url: "https://example.invalid/image.png" }) })));
jest.mock("../src/discord/commands/updateCommand.js", () => ({}));
jest.mock("../src/contracts/API/HypixelRebornAPI.js", () => ({}));
jest.mock("../src/contracts/API/mowojangAPI.js", () => ({ getUUID: jest.fn() }));
jest.mock("../API/functions/getLatestProfile.js", () => ({ getLatestProfile: jest.fn() }));
jest.mock("../API/stats/weight.js", () => jest.fn());

const {
  extractUsername,
  extractRank,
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
} = require("../src/minecraft/handlers/guildEventHandlers.js");

// Create a mock context that records broadcasts
function mockCtx(overrides = {}) {
  const calls = [];
  return {
    calls,
    minecraft: {
      broadcastPlayerToggle: jest.fn((data) => calls.push({ type: "playerToggle", data })),
      broadcastHeadedEmbed: jest.fn((data) => calls.push({ type: "headedEmbed", data })),
      broadcastCleanEmbed: jest.fn((data) => calls.push({ type: "cleanEmbed", data })),
      broadcastOfficerCommand: jest.fn((data) => calls.push({ type: "officerCommand", data })),
    },
    discord: {},
    updateUser: jest.fn(),
    bot: { chat: jest.fn(), username: "TestBot" },
    client: { channels: { cache: { get: jest.fn(() => ({ send: jest.fn().mockResolvedValue({}) })) } } },
    ...overrides,
  };
}

describe("guild event handlers", () => {
  describe("utility functions", () => {
    it("extracts usernames from bracketed messages", () => {
      expect(extractUsername("[MVP+] PlayerName did something")).toBe("PlayerName");
      expect(extractUsername("[VIP] Player [Member] left the guild!")).toBe("Player");
    });

    it("extracts target rank from promotion/demotion messages", () => {
      expect(extractRank("Player was promoted from Member to Officer")).toBe("Officer");
    });
  });

  describe("login/logout", () => {
    it("handles login messages with joinMessage enabled", () => {
      const ctx = mockCtx();
      const result = handleLoginMessage("Guild > Player joined.", "§aGuild > §rPlayer joined.", ctx);
      expect(result).toBe(true);
      expect(ctx.minecraft.broadcastPlayerToggle).toHaveBeenCalledTimes(1);
      expect(ctx.minecraft.broadcastPlayerToggle.mock.calls[0][0].username).toBe("Player");
    });

    it("does not handle login when message does not match", () => {
      const ctx = mockCtx();
      expect(handleLoginMessage("not a login message", "", ctx)).toBe(false);
    });

    it("handles logout messages", () => {
      const ctx = mockCtx();
      const result = handleLogoutMessage("Guild > Player left.", "§aGuild > §rPlayer left.", ctx);
      expect(result).toBe(true);
      expect(ctx.minecraft.broadcastPlayerToggle).toHaveBeenCalledTimes(1);
      expect(ctx.minecraft.broadcastPlayerToggle.mock.calls[0][0].username).toBe("Player");
    });
  });

  describe("join/leave/kick/promote/demote", () => {
    it("handles join messages and calls updateUser", async () => {
      const ctx = mockCtx();
      const result = await handleJoinMessage("[MVP+] Player joined the guild!", ctx);
      expect(result).toBe(true);
      expect(ctx.updateUser).toHaveBeenCalledWith("Player");
      expect(ctx.minecraft.broadcastHeadedEmbed).toHaveBeenCalledTimes(1);
    });

    it("handles leave messages and calls updateUser", async () => {
      const ctx = mockCtx();
      const result = await handleLeaveMessage("[MVP+] Player left the guild!", ctx);
      expect(result).toBe(true);
      expect(ctx.updateUser).toHaveBeenCalledWith("Player");
    });

    it("handles kick messages and calls updateUser", async () => {
      const ctx = mockCtx();
      const result = await handleKickMessage("[MVP+] Player was kicked from the guild by Admin", ctx);
      expect(result).toBe(true);
      expect(ctx.updateUser).toHaveBeenCalledWith("Player");
    });

    it("handles promotion with rank extraction", async () => {
      const ctx = mockCtx();
      const result = await handlePromotionMessage("[MVP+] Player was promoted from Member to Officer", ctx);
      expect(result).toBe(true);
      expect(ctx.minecraft.broadcastCleanEmbed).toHaveBeenCalledTimes(1);
    });

    it("handles demotion with rank extraction", async () => {
      const ctx = mockCtx();
      const result = await handleDemotionMessage("[MVP+] Player was demoted from Officer to Member", ctx);
      expect(result).toBe(true);
      expect(ctx.minecraft.broadcastCleanEmbed).toHaveBeenCalledTimes(1);
    });
  });

  describe("simple broadcasts", () => {
    it("handles no-permission messages", () => {
      const ctx = mockCtx();
      const result = handleSimpleBroadcasts("You must be the Guild Master to use that command!", ctx);
      expect(result).toBe(true);
      expect(ctx.minecraft.broadcastCleanEmbed).toHaveBeenCalledTimes(1);
    });

    it("handles already-muted messages", () => {
      const ctx = mockCtx();
      const result = handleSimpleBroadcasts("This player is already muted!", ctx);
      expect(result).toBe(true);
    });

    it("returns false for unhandled messages", () => {
      const ctx = mockCtx();
      const result = handleSimpleBroadcasts("some random message", ctx);
      expect(result).toBe(false);
    });
  });

  describe("blocked messages", () => {
    it("handles blocked comment notifications", () => {
      const ctx = mockCtx();
      const result = handleBlockedMessage('We blocked your comment "banned phrase" for containing a banned word.', ctx);
      expect(result).toBe(true);
      expect(ctx.minecraft.broadcastCleanEmbed).toHaveBeenCalledTimes(1);
    });
  });

  describe("muted messages", () => {
    it("handles muted notifications with formatted message", () => {
      const ctx = mockCtx();
      const result = handleMutedMessage("Your mute will expire in 2 hours.", ctx);
      expect(result).toBe(true);
      expect(ctx.minecraft.broadcastHeadedEmbed).toHaveBeenCalledTimes(1);
    });
  });

  describe("blacklist messages", () => {
    it("handles blacklist add", () => {
      const ctx = mockCtx();
      const result = handleBlacklistMessages("Added Player to your ignore list.", ctx);
      expect(result).toBe(true);
    });

    it("handles blacklist remove", () => {
      const ctx = mockCtx();
      const result = handleBlacklistMessages("Removed Player from your ignore list.", ctx);
      expect(result).toBe(true);
    });

    it("handles already-blacklisted", () => {
      const ctx = mockCtx();
      const result = handleBlacklistMessages(
        "You've already ignored that player! /ignore remove Player to unignore them!",
        ctx,
      );
      expect(result).toBe(true);
    });

    it("returns false for non-blacklist messages", () => {
      const ctx = mockCtx();
      const result = handleBlacklistMessages("Player left the guild!", ctx);
      expect(result).toBe(false);
    });
  });

  describe("invite messages", () => {
    it("handles online invites", () => {
      const ctx = mockCtx();
      const result = handleInviteMessages(
        "You invited [MVP+] Player to your guild. They have 5 minutes to accept.",
        ctx,
      );
      expect(result).toBe(true);
    });

    it("handles failed invites", () => {
      const ctx = mockCtx();
      const result = handleInviteMessages("[MVP+] Player is already in your guild!", ctx);
      expect(result).toBe(true);
    });

    it("returns false for non-invite messages", () => {
      const ctx = mockCtx();
      const result = handleInviteMessages("Player joined the guild!", ctx);
      expect(result).toBe(false);
    });
  });

  describe("mute messages", () => {
    it("handles guild mute", () => {
      const ctx = mockCtx();
      const result = handleMuteMessages("[ADMIN] AdminUser has muted the guild chat for 1h", ctx);
      expect(result).toBe(true);
    });

    it("handles user unmute", () => {
      const ctx = mockCtx();
      const result = handleMuteMessages("[ADMIN] AdminUser has unmuted TargetUser", ctx);
      expect(result).toBe(true);
    });

    it("returns false for non-mute messages", () => {
      const ctx = mockCtx();
      const result = handleMuteMessages("Guild > Player: hello", ctx);
      expect(result).toBe(false);
    });
  });

  describe("player status", () => {
    it("handles player-not-in-guild", () => {
      const ctx = mockCtx();
      const result = handlePlayerStatusMessages("[MVP+] TargetPlayer is not in your guild!", ctx);
      expect(result).toBe(true);
    });

    it("handles lowest rank", () => {
      const ctx = mockCtx();
      const result = handlePlayerStatusMessages("[MVP+] TargetPlayer is already the lowest rank you've created!", ctx);
      expect(result).toBe(true);
    });
  });

  describe("misc handlers", () => {
    it("handles too-fast warnings", () => {
      const ctx = mockCtx();
      const result = handleTooFastMessage("You are sending commands too fast! Please slow down.", ctx);
      expect(result).toBe(true);
    });

    it("handles player not found", () => {
      const ctx = mockCtx();
      const result = handlePlayerNotFoundMessage("Can't find a player by the name of 'unknownuser'", ctx);
      expect(result).toBe(true);
    });

    it("handles repeat message", () => {
      const ctx = mockCtx();
      const result = handleRepeatMessage("You cannot say the same message twice!", ctx);
      expect(result).toBeTruthy(); // returns the send() promise
    });

    it("handles guild level up", () => {
      const ctx = mockCtx();
      const result = handleGuildLevelUpMessage("The guild has reached Level 42!", ctx);
      expect(result).toBe(true);
      expect(ctx.minecraft.broadcastCleanEmbed).toHaveBeenCalledTimes(1);
    });

    it("handles guild quest completion", () => {
      const ctx = mockCtx();
      const result = handleGuildQuestCompletion("GUILD QUEST TIER 3 COMPLETED", ctx);
      expect(result).toBe(true);
      expect(ctx.minecraft.broadcastHeadedEmbed).toHaveBeenCalledTimes(1);
    });
  });
});
