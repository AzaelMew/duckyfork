describe("DiscordManager officer bridge relay", () => {
  beforeEach(() => {
    jest.resetModules();
    jest.clearAllMocks();

    jest.doMock("discord.js", () => ({
      Client: jest.fn(),
      Collection: jest.fn(),
      AttachmentBuilder: jest.fn(),
      GatewayIntentBits: {
        Guilds: 1,
        GuildMessages: 2,
        MessageContent: 3,
      },
    }));
    jest.doMock("../src/discord/handlers/MessageHandler.js", () => jest.fn());
    jest.doMock("../src/discord/handlers/StateHandler.js", () => jest.fn().mockImplementation(() => ({})));
    jest.doMock("../src/discord/CommandHandler.js", () => jest.fn());
    jest.doMock("../src/contracts/messageToImage.js", () => jest.fn());
  });

  function loadManagerWithRelay(relayConfig) {
    const axios = { post: jest.fn().mockResolvedValue({}) };
    jest.doMock("axios", () => axios);

    const config = require("../config.json");
    config.discord.bridgeRelay = relayConfig;
    config.minecraft.guild = { name: "fallback-guild" };

    const DiscordManager = require("../src/discord/DiscordManager.js");
    const manager = new DiscordManager({
      minecraft: {
        bot: {
          username: "BridgeBot",
        },
      },
    });

    return { axios, manager };
  }

  it("does not post when bridge relay is disabled", async () => {
    const { axios, manager } = loadManagerWithRelay({
      enabled: false,
      url: "https://relay.example/api/message",
      token: "test-token",
      guild: "test-guild",
    });

    await manager.relayOfficerBridge({
      username: "OfficerUser",
      message: "hello",
      guildRank: "Officer",
    });

    expect(axios.post).not.toHaveBeenCalled();
  });

  it("posts officer messages when bridge relay is configured", async () => {
    const { axios, manager } = loadManagerWithRelay({
      enabled: true,
      url: "https://relay.example/api/message",
      token: "test-token",
      guild: "test-guild",
    });

    await manager.relayOfficerBridge({
      username: "OfficerUser",
      message: "hello",
      guildRank: "Officer",
    });

    expect(axios.post).toHaveBeenCalledWith(
      "https://relay.example/api/message",
      {
        author: "OfficerUser",
        guild: "test-guild",
        message: "hello",
        type: "Officer",
        guildRank: "Officer",
      },
      {
        headers: {
          Authorization: "test-token",
        },
      }
    );
  });

  it("does not relay messages from the bridge bot itself", async () => {
    const { axios, manager } = loadManagerWithRelay({
      enabled: true,
      url: "https://relay.example/api/message",
      token: "test-token",
      guild: "test-guild",
    });

    await manager.relayOfficerBridge({
      username: "BridgeBot",
      message: "loop",
      guildRank: "Officer",
    });

    expect(axios.post).not.toHaveBeenCalled();
  });
});
