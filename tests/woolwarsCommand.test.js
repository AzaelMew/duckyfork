jest.mock("../src/contracts/API/HypixelRebornAPI.js", () => ({
  getPlayer: jest.fn(),
}));

const hypixel = require("../src/contracts/API/HypixelRebornAPI.js");
const WoolwarsCommand = require("../src/minecraft/commands/woolwarsCommand.js");

describe("WoolwarsCommand", () => {
  function createCommand() {
    const command = new WoolwarsCommand({});
    command.send = jest.fn();
    return command;
  }

  beforeEach(() => {
    jest.clearAllMocks();
  });

  it("uses the native Hypixel API Reborn v12 WoolGames shape", async () => {
    hypixel.getPlayer.mockResolvedValue({
      stats: {
        WoolGames: {
          level: 6,
          woolWars: {
            wins: 5,
            gamesPlayed: 10,
            kills: 20,
            deaths: 4,
            blocksBroken: 40,
            woolsPlaced: 30,
          },
        },
      },
    });
    const command = createCommand();

    await command.onCommand("FallbackUser", "!ww PlayerName");

    expect(hypixel.getPlayer).toHaveBeenCalledWith("PlayerName");
    expect(command.send).toHaveBeenCalledWith(expect.stringContaining("[6✫] PlayerName"));
    expect(command.send).toHaveBeenCalledWith(expect.stringContaining("W: 5"));
  });

  it("reports a friendly error when the player has no WoolWars stats", async () => {
    hypixel.getPlayer.mockResolvedValue({ stats: { WoolGames: {} } });
    const command = createCommand();

    await command.onCommand("FallbackUser", "!ww PlayerName");

    expect(command.send).toHaveBeenCalledWith("/gc [ERROR] Error: This player has never played WoolWars.");
  });
});
