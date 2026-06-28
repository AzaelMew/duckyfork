const MinecraftManager = require("./minecraft/MinecraftManager.js");
const DiscordManager = require("./discord/DiscordManager.js");
const ExpressManager = require('./express/ExpressManager.js')
const Configuration = require("./Configuration.js");

if (Configuration.loadAndUpdateConfig) {
  Configuration.loadAndUpdateConfig();
}

const config = require("../config.json");
// eslint-disable-next-line no-unused-vars
const Updater = require("./Updater.js");

class Application {
  async register() {
    this.discord = new DiscordManager(this);
    this.minecraft = new MinecraftManager(this);
    this.express = new ExpressManager(this)

    this.discord.setBridge(this.minecraft);
    this.minecraft.setBridge(this.discord);
  }

  async connect() {
    this.discord.connect();
    this.minecraft.connect();

    if (config.web.enabled === true) {
      this.express.initialize()
    }
  }
}

module.exports = new Application();
