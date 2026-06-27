const fs = require("fs");
const os = require("os");
const path = require("path");

const {
  formatDefaultLogValue,
  loadAndUpdateConfig,
  mergeDefaults,
} = require("../src/Configuration.js");

describe("Configuration defaults", () => {
  it("fills missing nested defaults without replacing existing values", () => {
    const config = {
      discord: {
        bot: {
          token: "real-token",
        },
      },
    };
    const defaults = {
      discord: {
        bot: {
          token: "placeholder-token",
          serverID: "server-id",
        },
        commands: {
          prefix: "!",
        },
      },
    };

    mergeDefaults(config, defaults);

    expect(config.discord.bot.token).toBe("real-token");
    expect(config.discord.bot.serverID).toBe("server-id");
    expect(config.discord.commands.prefix).toBe("!");
  });

  it("repairs invalid short message formats", () => {
    const config = {
      minecraft: {
        bot: {
          messageFormat: ">",
        },
      },
    };
    const defaults = {
      minecraft: {
        bot: {
          messageFormat: "{username} » {message}",
        },
      },
    };

    mergeDefaults(config, defaults);

    expect(config.minecraft.bot.messageFormat).toBe("{username} » {message}");
  });

  it("redacts sensitive default values in update logs", () => {
    expect(formatDefaultLogValue("discord.bot.token", "secret-token")).toBe("[REDACTED]");
    expect(formatDefaultLogValue("minecraft.API.hypixelAPIkey", "secret-key")).toBe("[REDACTED]");
    expect(formatDefaultLogValue("web.port", 1439)).toBe("1439");
  });

  it("updates a config file from an example config file", () => {
    const tempDir = fs.mkdtempSync(path.join(os.tmpdir(), "ducky-config-"));
    const configPath = path.join(tempDir, "config.json");
    const exampleConfigPath = path.join(tempDir, "config.example.json");
    const logger = { configUpdateMessage: jest.fn() };

    fs.writeFileSync(configPath, JSON.stringify({ web: { enabled: false } }));
    fs.writeFileSync(exampleConfigPath, JSON.stringify({
      web: {
        enabled: false,
        token: "WEBSOCKET_TOKEN",
        allowRawCommands: false,
      },
    }));

    const config = loadAndUpdateConfig({ configPath, exampleConfigPath, logger });

    expect(config.web.allowRawCommands).toBe(false);
    expect(JSON.parse(fs.readFileSync(configPath)).web.allowRawCommands).toBe(false);
    expect(logger.configUpdateMessage).toHaveBeenCalledWith("web.token: [REDACTED]");
  });
});
