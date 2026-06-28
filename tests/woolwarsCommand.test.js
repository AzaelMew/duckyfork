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

  it("uses the raw Hypixel player payload shape expected by the command", async () => {
    hypixel.getPlayer.mockResolvedValue({
      player: {
        stats: {
          WoolGames: {
            progression: { experience: 15000 },
            wool_wars: {
              stats: {
                wins: 5,
                games_played: 10,
                kills: 20,
                deaths: 4,
                blocks_broken: 40,
                wool_placed: 30,
              },
            },
          },
        },
      },
    });
    const command = createCommand();

    await command.onCommand("FallbackUser", "!ww PlayerName");

    expect(hypixel.getPlayer).toHaveBeenCalledWith("PlayerName", { raw: true });
    expect(command.send).toHaveBeenCalledWith(expect.stringContaining("[6✫] PlayerName"));
    expect(command.send).toHaveBeenCalledWith(expect.stringContaining("W: 5"));
  });

  it("reports a friendly error when the player has no WoolWars stats", async () => {
    hypixel.getPlayer.mockResolvedValue({ player: { stats: {} } });
    const command = createCommand();

    await command.onCommand("FallbackUser", "!ww PlayerName");

    expect(command.send).toHaveBeenCalledWith("/gc [ERROR] Error: This player has never played WoolWars.");
  });
});
