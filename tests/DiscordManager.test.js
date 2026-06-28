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
    const CommandHandler = require("../src/discord/CommandHandler.js");
    const MessageHandler = require("../src/discord/handlers/MessageHandler.js");
    const manager = new DiscordManager({
      minecraft: {
        bot: {
          username: "BridgeBot",
        },
      },
    });

    return { axios, CommandHandler, manager, MessageHandler };
  }

  it("constructs one CommandHandler and shares it with MessageHandler", () => {
    const { CommandHandler, manager, MessageHandler } = loadManagerWithRelay({ enabled: false });

    expect(CommandHandler).toHaveBeenCalledTimes(1);
    expect(manager.commandHandler).toBe(CommandHandler.mock.instances[0]);
    expect(MessageHandler).toHaveBeenCalledWith(manager, manager.commandHandler);
  });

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

  it("connect delegates startup steps in order", () => {
    const { manager } = loadManagerWithRelay({ enabled: false });
    const calls = [];
    manager.createClient = jest.fn(() => ({ label: "client" }));
    manager.registerClientEvents = jest.fn(() => calls.push("events"));
    manager.loginClient = jest.fn(() => calls.push("login"));
    manager.registerCommands = jest.fn(() => calls.push("commands"));
    manager.registerDiscordEvents = jest.fn(() => calls.push("discord-events"));
    manager.registerShutdownHandler = jest.fn(() => calls.push("shutdown"));

    manager.connect();

    expect(global.imgurUrl).toBe("");
    expect(global.client).toEqual({ label: "client" });
    expect(manager.client).toBe(global.client);
    expect(calls).toEqual(["events", "login", "commands", "discord-events", "shutdown"]);
  });

  it("registers Discord client event callbacks", () => {
    const { manager } = loadManagerWithRelay({ enabled: false });
    manager.client = { on: jest.fn() };
    manager.stateHandler.onReady = jest.fn();
    manager.messageHandler.onMessage = jest.fn();

    manager.registerClientEvents();

    expect(manager.client.on).toHaveBeenCalledWith("clientReady", expect.any(Function));
    expect(manager.client.on).toHaveBeenCalledWith("messageCreate", expect.any(Function));
  });
});
