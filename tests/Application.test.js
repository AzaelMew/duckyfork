describe("Application web API startup", () => {
  beforeEach(() => {
    jest.resetModules();
  });

  function loadApplicationWithWebEnabled(enabled) {
    const MinecraftManager = jest.fn().mockImplementation(() => ({
      setBridge: jest.fn(),
      connect: jest.fn(),
    }));
    const DiscordManager = jest.fn().mockImplementation(() => ({
      setBridge: jest.fn(),
      connect: jest.fn(),
    }));
    const ExpressManager = jest.fn().mockImplementation(() => ({
      initialize: jest.fn(),
    }));

    jest.doMock("../src/minecraft/MinecraftManager.js", () => MinecraftManager);
    jest.doMock("../src/discord/DiscordManager.js", () => DiscordManager);
    jest.doMock("../src/express/ExpressManager.js", () => ExpressManager);
    jest.doMock("../src/Configuration.js", () => ({}));
    jest.doMock("../src/Updater.js", () => ({}));

    const config = require("../config.json");
    config.web.enabled = enabled;

    const app = require("../src/Application.js");
    return { app, ExpressManager };
  }

  it("does not start Express API when config.web.enabled is false", async () => {
    const { app, ExpressManager } = loadApplicationWithWebEnabled(false);

    await app.register();
    await app.connect();

    expect(ExpressManager.mock.results[0].value.initialize).not.toHaveBeenCalled();
  });

  it("starts Express API when config.web.enabled is true", async () => {
    const { app, ExpressManager } = loadApplicationWithWebEnabled(true);

    await app.register();
    await app.connect();

    expect(ExpressManager.mock.results[0].value.initialize).toHaveBeenCalledTimes(1);
  });
});
