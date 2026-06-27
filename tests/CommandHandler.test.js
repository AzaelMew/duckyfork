describe("Discord CommandHandler legacy command loading", () => {
  beforeEach(() => {
    jest.resetModules();
    jest.clearAllMocks();

    jest.doMock("@discordjs/rest", () => ({
      REST: jest.fn().mockImplementation(() => ({
        setToken: jest.fn().mockReturnThis(),
        put: jest.fn().mockResolvedValue({}),
      })),
    }));
    jest.doMock("discord-api-types/v9", () => ({
      Routes: {
        applicationGuildCommands: jest.fn(() => "/commands"),
      },
    }));
    jest.doMock("discord.js", () => ({
      Collection: class Collection extends Map {
        find(predicate) {
          for (const value of this.values()) {
            if (predicate(value)) {
              return value;
            }
          }
          return undefined;
        }
      },
    }));
    jest.doMock("fs", () => ({
      ...jest.requireActual("fs"),
      readdirSync: jest.fn((directory) => {
        if (directory === "src/discord/commands") {
          return [];
        }
        if (directory === "./src/discord/oldcommands") {
          return ["PingCommand.js"];
        }
        return [];
      }),
    }));
    jest.doMock("../src/discord/oldcommands/PingCommand.js", () => class PingCommand {
      constructor() {
        this.name = "ping";
        this.permission = "all";
      }

      onCommand() {}
    }, { virtual: true });
  });

  function loadHandlerWithConfig(commandsConfig) {
    const config = require("../config.json");
    config.discord.bot.token = "MTA.test.token";
    config.discord.bot.serverID = "server-id";
    config.discord.commands = {
      users: [],
      commandRole: "command-role",
      modRole: "mod-role",
      ...commandsConfig,
    };

    const CommandHandler = require("../src/discord/CommandHandler.js");
    return new CommandHandler({});
  }

  it("loads legacy prefix commands by default", () => {
    const handler = loadHandlerWithConfig({ prefix: "!" });

    expect(handler.oldcommands.has("ping")).toBe(true);
  });

  it("can disable legacy prefix commands with config.discord.commands.oldCommandsEnabled", () => {
    const handler = loadHandlerWithConfig({
      prefix: "!",
      oldCommandsEnabled: false,
    });

    expect(handler.oldcommands.size).toBe(0);
  });

  it("defaults the legacy prefix to ! when no prefix is configured", () => {
    const handler = loadHandlerWithConfig({ oldCommandsEnabled: false });

    expect(handler.prefix).toBe("!");
  });

  function makeMessage(content, memberOverrides = {}) {
    return {
      content,
      channel: {
        send: jest.fn(),
      },
      member: {
        id: "user-id",
        roles: {
          cache: {
            find: jest.fn(),
          },
        },
        ...memberOverrides,
      },
    };
  }

  it("returns false for non-prefix messages and unknown legacy commands", () => {
    const handler = loadHandlerWithConfig({ prefix: "!", oldCommandsEnabled: false });

    expect(handler.handle(makeMessage("hello"))).toBe(false);
    expect(handler.handle(makeMessage("!missing"))).toBe(false);
  });

  it("executes all-permission legacy commands", () => {
    const handler = loadHandlerWithConfig({ prefix: "!", oldCommandsEnabled: false });
    const onCommand = jest.fn();
    const message = makeMessage("!ping");
    handler.oldcommands.set("ping", {
      name: "ping",
      permission: "all",
      onCommand,
    });

    expect(handler.handle(message)).toBe(true);
    expect(onCommand).toHaveBeenCalledWith(message);
    expect(message.channel.send).not.toHaveBeenCalled();
  });

  it("rejects restricted legacy commands when the member lacks permission", () => {
    const handler = loadHandlerWithConfig({ prefix: "!", oldCommandsEnabled: false });
    const onCommand = jest.fn();
    const message = makeMessage("!staff");
    handler.oldcommands.set("staff", {
      name: "staff",
      permission: "commander",
      onCommand,
    });

    handler.handle(message);

    expect(onCommand).not.toHaveBeenCalled();
    expect(message.channel.send).toHaveBeenCalledWith({
      embeds: [{
        description: "You don't have permission to do that.",
        color: 0xDC143C,
      }],
    });
  });
});
