const { Client, Collection, AttachmentBuilder, GatewayIntentBits } = require("discord.js");
const CommunicationBridge = require("../contracts/CommunicationBridge.js");
const { replaceVariables } = require("../contracts/helperFunctions.js");
const messageToImage = require("../contracts/messageToImage.js");
const MessageHandler = require("./handlers/MessageHandler.js");
const StateHandler = require("./handlers/StateHandler.js");
const CommandHandler = require("./CommandHandler.js");
const config = require("../../config.json");
const Logger = require(".././Logger.js");
const path = require("node:path");
const fs = require("fs");
const axios = require('axios');
const {
  buildCommandEmbed,
  buildImageEmbed,
  buildMinecraftChatEmbed,
  buildMultiImageEmbeds,
  buildOfficerEmbed,
  buildPlayerToggleEmbed,
  buildPlayerToggleWebhookPayload,
  buildTextImageEmbed,
  cleanMessage,
  extractLinks,
  hexToDec,
  minecraftAvatar,
  removeMentions,
  stripMinecraftFormatting,
} = require("./broadcastFormatting.js");

class DiscordManager extends CommunicationBridge {
  constructor(app) {
    super();

    this.app = app;

    this.stateHandler = new StateHandler(this);
    this.commandHandler = new CommandHandler(this);
    this.messageHandler = new MessageHandler(this, this.commandHandler)
  }

  connect() {
    global.imgurUrl = "";
    global.client = this.createClient();
    this.client = client;

    this.registerClientEvents();
    this.loginClient();
    this.registerCommands();
    this.registerDiscordEvents();
    this.registerShutdownHandler();
  }

  createClient() {
    return new Client({
      intents: [GatewayIntentBits.Guilds, GatewayIntentBits.GuildMessages, GatewayIntentBits.MessageContent],
    });
  }

  registerClientEvents() {
    this.client.on("clientReady", () => this.stateHandler.onReady());
    this.client.on("messageCreate", (message) => this.messageHandler.onMessage(message));
  }

  loginClient() {
    this.client.login(config.discord.bot.token).catch((error) => {
      Logger.errorMessage(error);
    });
  }

  registerCommands() {
    client.commands = new Collection();
    const commandFiles = fs.readdirSync("src/discord/commands").filter((file) => file.endsWith(".js"));

    for (const file of commandFiles) {
      const command = require(`./commands/${file}`);
      if (command.verificationCommand === true && config.verification.enabled === false) {
        continue;
      }

      client.commands.set(command.name, command);
    }
  }

  registerDiscordEvents() {
    const eventsPath = path.join(__dirname, "events");
    const eventFiles = fs.readdirSync(eventsPath).filter((file) => file.endsWith(".js"));

    for (const file of eventFiles) {
      const filePath = path.join(eventsPath, file);
      const event = require(filePath);
      event.once
        ? client.once(event.name, (...args) => event.execute(...args))
        : client.on(event.name, (...args) => event.execute(...args));
    }
  }

  registerShutdownHandler() {
    process.on("SIGINT", async () => {
      await this.stateHandler.onClose();

      process.kill(process.pid, "SIGTERM");
    });
  }

  async getWebhook(discord, type) {
    const channel = await this.stateHandler.getChannel(type);
    const webhooks = await channel.fetchWebhooks();

    if (webhooks.size === 0) {
      channel.createWebhook({
        name: "Hypixel Chat Bridge",
        avatar: "https://imgur.com/tgwQJTX.png",
      });

      await this.getWebhook(discord, type);
    }

    return webhooks.first();
  }

  async onBroadcast({ fullMessage, chat, chatType, username, rank, guildRank, message, color = 1752220 }) {
    if (!this.hasValidBroadcastInput({ chat, chatType, username, message })) {
      return;
    }

    const mode = this.getBroadcastMode(chat);
    message = this.prepareBroadcastMessage({ fullMessage, chat, chatType, username, rank, guildRank, message });
    const channel = await this.getBroadcastChannel(chat);
    if (channel === undefined) {
      return;
    }

    this.sendPendingImageUrl({ channel, username, message });
    await this.sendBroadcastByMode({ channel, mode, fullMessage, chatType, username, guildRank, message, color });
  }

  hasValidBroadcastInput({ chat, chatType, username, message }) {
    return !(
      (chat === undefined && chatType !== "debugChannel") ||
      ((username === undefined || message === undefined) && chat !== "debugChannel")
    );
  }

  getBroadcastMode(chat) {
    return chat === "debugChannel" ? "minecraft" : config.discord.other.messageMode.toLowerCase();
  }

  prepareBroadcastMessage({ fullMessage, chat, chatType, username, rank, guildRank, message }) {
    if (chat === "debugChannel") {
      return fullMessage;
    }

    Logger.broadcastMessage(
      `${username} [${stripMinecraftFormatting(guildRank)}]: ${message}`,
      "Discord",
    );

    if (config.discord.other.messageMode === "minecraft") {
      return replaceVariables(config.discord.other.messageFormat, { chatType, username, rank, guildRank, message });
    }

    return message;
  }

  async getBroadcastChannel(chat) {
    const channel = await this.stateHandler.getChannel(chat || "Guild");
    if (channel === undefined) {
      Logger.errorMessage(`Channel ${chat} not found!`);
    }

    return channel;
  }

  sendPendingImageUrl({ channel, username, message }) {
    if (username === bot.username && message.endsWith("Check Discord Bridge for image.")) {
      channel.send(imgurUrl);
      imgurUrl = "";
    }
  }

  async sendBroadcastByMode({ channel, mode, fullMessage, chatType, username, guildRank, message, color }) {
    switch (mode) {
      case "bot":
        await this.sendBotChatMessage({ channel, message, color, guildRank, username });
        break;
      case "webhook":
        await this.sendWebhookChatMessage({ chatType, username, message });
        break;
      case "minecraft":
        await this.sendMinecraftChatImage({ channel, fullMessage, username, message });
        break;
      default:
        throw new Error("Invalid message mode: must be bot, webhook or minecraft");
    }
  }

  async sendBotChatMessage({ channel, message, color, guildRank, username }) {
    await channel.send({
      embeds: [buildMinecraftChatEmbed({ message, color, guildRank, username })],
    });

    this.sendExtractedLinks(channel, message);
  }

  async sendWebhookChatMessage({ chatType, username, message }) {
    message = this.cleanMessage(message);
    if (message.length === 0) {
      return;
    }

    this.app.discord.webhook = await this.getWebhook(this.app.discord, chatType);
    this.app.discord.webhook.send({
      content: message,
      username: username,
      avatarURL: `https://www.mc-heads.net/avatar/${username}`,
    });
  }

  async sendMinecraftChatImage({ channel, fullMessage, username, message }) {
    if (fullMessage.length === 0) {
      return;
    }

    await channel.send({
      files: [
        new AttachmentBuilder(await messageToImage(message, username), {
          name: `${username}.png`,
        }),
      ],
    });

    this.sendExtractedLinks(channel, message);
  }

  async sendGuildEmbeds(embeds) {
    const channel = await this.stateHandler.getChannel("Guild");
    channel.send({ embeds });
  }

  sendExtractedLinks(channel, message) {
    const links = extractLinks(message);
    if (links) {
      channel.send(links);
    }
  }

  async sendMessageImage(channel, fullMessage, username) {
    await channel.send({
      files: [
        new AttachmentBuilder(await messageToImage(fullMessage), {
          name: `${username}.png`,
        }),
      ],
    });
  }

  async onBroadcastCleanEmbed({ message, color, channel }) {
    Logger.broadcastMessage(message, "Event");
    await this.sendGuildEmbeds([
      {
        color: color,
        description: message,
      },
    ]);
  }

  async onBroadcastHeadedEmbed({ message, title, icon, color, channel }) {
    Logger.broadcastMessage(message, "Event");

    channel = await this.stateHandler.getChannel(channel);

    channel.send({
      embeds: [
        {
          color: color,
          author: {
            name: title,
            icon_url: icon,
          },
          description: message,
        },
      ],
    });
  }

  async onImageBroadcast({ username, url }) {
    await this.sendGuildEmbeds([buildImageEmbed({ username, url, footer: "BOT" })])
  }

  async onImageBroadcast2({ username, url }) {
    const urls = url.split(" | ")

    await this.sendGuildEmbeds(buildMultiImageEmbeds({ username, urls }))
  }

  async relayOfficerBridge({ username, message, guildRank }) {
    const relayConfig = config.discord.bridgeRelay;

    if (relayConfig?.enabled !== true || !relayConfig.url || !relayConfig.token) {
      return;
    }

    if (username === this.app.minecraft.bot.username) {
      return;
    }

    await axios.post(relayConfig.url, {
      author: username,
      guild: relayConfig.guild || config.minecraft.guild?.name || "guild",
      message,
      type: "Officer",
      guildRank,
    }, {
      headers: {
        Authorization: relayConfig.token,
      },
    });
  }

  async onOfficerBroadcast({ username, message, guildRank }) {
    switch (this.app.config.discord.messageMode.toLowerCase()) {
      case 'bot': {
        const channel = await this.stateHandler.getChannel("officer");

        await this.relayOfficerBridge({ username, message, guildRank });

        channel.send({
          embeds: [buildOfficerEmbed({ message, guildRank, username })],
        })
        break

      }
      case 'webhook':
        message = removeMentions(message) // Stop pinging @everyone or @here
        this.app.discord.webhook.send(
          message, { username: username, avatarURL: minecraftAvatar(username) }
        )
        break

      default:
        throw new Error('Invalid message mode: must be bot or webhook')
    }
  }
  async onOfficerCommand({ message, color }) {
    const channel = await this.stateHandler.getChannel("Officer");
    channel.send({
      embeds: [{
        color: color,
        description: message,
      }]
    })
  }

  async onTextEmbedBroadcast({ username, message, guildRank, url, overflow }) {
    Logger.broadcastMessage(`${username} [${guildRank}]: ${message}`, "Event")
    switch (config.discord.other.messageMode.toLowerCase()) {
      case 'bot': {
        await this.sendGuildEmbeds([buildTextImageEmbed({ message, guildRank, username, url })])
        break

      }
      case 'webhook':
        message = removeMentions(message) // Stop pinging @everyone or @here
        this.app.discord.webhook.send(
          message, { username: username, avatarURL: minecraftAvatar(username) }
        )
        break

      default:
        throw new Error('Invalid message mode: must be bot or webhook')
    }
  }
  async onFuckEmbedBroadcast({ username, message, url }) {

    switch (config.discord.other.messageMode.toLowerCase()) {
      case 'bot': {
        await this.sendGuildEmbeds([buildImageEmbed({ username, url })])
        break

      }
      case 'webhook':
        message = removeMentions(message) // Stop pinging @everyone or @here
        this.app.discord.webhook.send(
          message, { username: username, avatarURL: minecraftAvatar(username) }
        )
        break

      default:
        throw new Error('Invalid message mode: must be bot or webhook')
    }
  }
  async onBroadcastNewImage({ username, image, icon }) {
    Logger.broadcastMessage(image, "Event");

    switch (config.discord.other.messageMode.toLowerCase()) {
      case 'bot': {
        await this.sendGuildEmbeds([buildImageEmbed({ username, url: image, icon, footer: "BOT" })])
        break

      }
      case 'webhook':
        //message = removeMentions(message) // Stop pinging @everyone or @here
        /*this.app.discord.webhook.send(
          message, { username: username, avatarURL: minecraftAvatar(username) }
        )*/
        break

      default:
        throw new Error('Invalid message mode: must be bot or webhook')
    }
  }

  async onBroadcastCommandEmbed({ username, message }) {
    Logger.broadcastMessage(message, "Event");

    await this.sendGuildEmbeds([buildCommandEmbed({ username, message })])
  }

  async onBroadcastCommandEmbed2({ username, message }) {
    Logger.broadcastMessage(message, "Event");


    await this.sendGuildEmbeds([buildCommandEmbed({ message })])
  }

  async onBroadcastCommandEmbed3({ username, message, icon }) {
    Logger.broadcastMessage(message, "Event");


    await this.sendGuildEmbeds([buildCommandEmbed({ username, message, icon })])
  }

  async onPlayerToggle({ fullMessage, username, message, color, channel }) {
    Logger.broadcastMessage(message, "Event");
    channel = await this.stateHandler.getChannel(channel);
    switch (config.discord.other.messageMode.toLowerCase()) {
      case "bot":
        channel.send({
          embeds: [buildPlayerToggleEmbed({ color, message, username })],
        });
        break;
      case "webhook":
        message = this.cleanMessage(message);
        if (message.length === 0) {
          return;
        }

        this.app.discord.webhook = await this.getWebhook(this.app.discord, "Guild");
        this.app.discord.webhook.send(buildPlayerToggleWebhookPayload({ color, message, username }));

        break;
      case "minecraft":
        await this.sendMessageImage(channel, fullMessage, username);
        break;
      default:
        throw new Error("Invalid message mode: must be bot or webhook");
    }
  }

  hexToDec(hex) {
    return hexToDec(hex);
  }

  cleanMessage(message) {
    return cleanMessage(message);
  }

  formatMessage(message, data) {
    return replaceVariables(message, data);
  }
}

module.exports = DiscordManager;
