const {
  getCommandData,
  getRankColor,
  isCommand,
  isDiscordMessage,
} = require("../src/minecraft/handlers/chatParsing.js");

describe("chatParsing", () => {
  describe("isDiscordMessage", () => {
    it("accepts supported Discord bridge message separators", () => {
      expect(isDiscordMessage("DuckySoSkilled » test")).toBe(true);
      expect(isDiscordMessage("DuckySoSkilled: test")).toBe(true);
      expect(isDiscordMessage("DuckySoSkilled > test")).toBe(true);
    });

    it("rejects URLs, Minecraft chat labels, and item sharing payloads", () => {
      expect(isDiscordMessage("https://example.com: test")).toBe(false);
      expect(isDiscordMessage("Guild > DuckySoSkilled: test")).toBe(false);
      expect(isDiscordMessage("<ItemSharing> payload")).toBe(false);
    });
  });

  describe("isCommand", () => {
    it("detects direct and bridged commands", () => {
      expect(isCommand("!help", "!")).toBe(true);
      expect(isCommand("DuckySoSkilled: !skyblock DuckySoSkilled", "!")).toBe(true);
      expect(isCommand("-rtca DeathStreks", "!")).toBe(true);
    });

    it("rejects non-command messages", () => {
      expect(isCommand("hello world", "!")).toBe(false);
      expect(isCommand("DuckySoSkilled: hello world", "!")).toBe(false);
    });
  });

  it("extracts player and command data", () => {
    expect(getCommandData("DuckySoSkilled: !skyblock DuckySoSkilled")).toMatchObject({
      player: "DuckySoSkilled",
      command: "!skyblock DuckySoSkilled",
    });
  });

  it("extracts rank color and defaults to gray", () => {
    expect(getRankColor("§b[MVP§0+§b] DuckySoSkilled" )).toBe("0");
    expect(getRankColor("DuckySoSkilled" )).toBe("7");
  });
});
