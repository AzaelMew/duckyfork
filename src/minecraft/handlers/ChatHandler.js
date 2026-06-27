const updateRolesCommand = require("../../discord/commands/updateCommand.js");
const delay = (ms) => new Promise((resolve) => setTimeout(resolve, ms));
const hypixel = require("../../contracts/API/HypixelRebornAPI.js");
const { getUUID } = require("../../contracts/API/mowojangAPI.js");
const eventHandler = require("../../contracts/EventHandler.js");
const { isUuid } = require("../../../API/utils/uuid.js");
const config = require("../../../config.json");
const { readFileSync } = require("fs");
const { getItemLore } = require("./loreRenderer.js");
const { encode: stufEncode, decode: stufDecode } = require("./stufCodec.js");
const chatParsing = require("./chatParsing.js");
const predicates = require("./messagePredicates.js");
const guildEvents = require("./guildEventHandlers.js");

let retsu = "";

class StateHandler extends eventHandler {
  constructor(minecraft, command, discord) {
    super();
    this.minecraft = minecraft;
    this.discord = discord;
    this.command = command;
  }

  registerEvents(bot) {
    this.bot = bot;
    this.bot.on("message", (message) => this.onMessage(message));
  }

  async onMessage(event) {
    const message = event.toString();
    const colouredMessage = event.toMotd();

    // NOTE: fixes "100/100❤     100/100✎ Mana" spam in the debug channel
    if (message.includes("✎ Mana") && message.includes("❤") && message.includes("/")) {
      return;
    }

    if (config.discord.channels.debugMode === true) {
      this.minecraft.broadcastMessage({
        fullMessage: colouredMessage,
        message: message,
        chat: "debugChannel",
      });
    }

    if (this.isLobbyJoinMessage(message) && config.discord.other.autoLimbo === true) {
      return bot.chat("/limbo");
    }

    if (this.isPartyMessage(message) && config.minecraft.fragBot.enabled === true) {
      const username = message.substr(54).startsWith("[")
        ? message.substr(54).split(" ")[1].trim()
        : message.substr(54).split(" ")[0].trim();

      const { blacklist, blacklisted, whitelist, whitelisted } = config.minecraft.fragBot;
      if (blacklist || whitelist) {
        const uuid = await getUUID(username);

        if (config.minecraft.fragBot.blacklist === true) {
          if (blacklisted.includes(username) || blacklisted.includes(uuid)) {
            return;
          }
        }

        const members = await hypixel
          .getGuild("player", bot.username)
          .then(async (guild) => guild.members.map((member) => member.uuid));
        if ((config.minecraft.fragBot.whitelist && whitelisted.includes(username)) || members.includes(uuid)) {
          this.send(`/party accept ${username}`);
          await delay(Math.floor(Math.random() * (6900 - 4200 + 1)) + 4200);
          this.send(`/party leave`);
        }
      } else {
        this.send(`/party accept ${username}`);
        await delay(Math.floor(Math.random() * (6900 - 4200 + 1)) + 4200);
        this.send(`/party leave`);
      }
    }

    // Guild event handlers (extracted to guildEventHandlers.js)
    const evtCtx = { minecraft: this.minecraft, discord: this.discord, updateUser: (u) => this.updateUser(u), bot: this.bot, client: global.client };

    if (await guildEvents.handleRequestMessage(message, evtCtx)) return;
    if (guildEvents.handleLoginMessage(message, colouredMessage, evtCtx)) return;
    if (guildEvents.handleLogoutMessage(message, colouredMessage, evtCtx)) return;
    if (await guildEvents.handleJoinMessage(message, evtCtx)) return;
    if (await guildEvents.handleLeaveMessage(message, evtCtx)) return;
    if (await guildEvents.handleKickMessage(message, evtCtx)) return;
    if (await guildEvents.handlePromotionMessage(message, evtCtx)) return;
    if (await guildEvents.handleDemotionMessage(message, evtCtx)) return;
    if (guildEvents.handleSimpleBroadcasts(message, evtCtx)) return;
    if (guildEvents.handleBlockedMessage(message, evtCtx)) return;
    if (guildEvents.handleRepeatMessage(message, evtCtx)) return;
    if (guildEvents.handleMutedMessage(message, evtCtx)) return;
    if (guildEvents.handleBlacklistMessages(message, evtCtx)) return;
    if (guildEvents.handleInviteMessages(message, evtCtx)) return;
    if (guildEvents.handleMuteMessages(message, evtCtx)) return;
    if (guildEvents.handlePlayerStatusMessages(message, evtCtx)) return;
    if (guildEvents.handleTooFastMessage(message, evtCtx)) return;
    if (guildEvents.handlePlayerNotFoundMessage(message, evtCtx)) return;
    if (guildEvents.handleGuildLevelUpMessage(message, evtCtx)) return;
    if (guildEvents.handleGuildQuestCompletion(message, evtCtx)) return;

        /*if (this.isPartyMessage(message)) {
      this.minecraft.broadcastCleanEmbed({ 
        message: `${message}`, 
        color: 15548997, 
        channel: 'Guild' 
      })  
    }*/

    const regex =
      config.discord.other.messageMode === "minecraft"
        ? /^(?<chatType>§[0-9a-fA-F](Guild|Officer)) > (?<rank>§[0-9a-fA-F](?:\[.*?\])?)?\s*(?<username>[^§\s]+)\s*(?:(?<guildRank>§[0-9a-fA-F](?:\[.*?\])?))?\s*§f: (?<message>.*)/
        : /^(?<chatType>\w+) > (?:(?:\[(?<rank>[^\]]+)\] )?(?:(?<username>\w+)(?: \[(?<guildRank>[^\]]+)\])?: )?)?(?<message>.+)$/;

    const match = (config.discord.other.messageMode === "minecraft" ? colouredMessage : message).match(regex);
    if (!match) {
      return;
    }
    if (this.isDiscordMessage(match.groups.message) === false) {
      const { chatType, rank, username, guildRank = "[Member]", message } = match.groups;
      if (message.includes("replying to") && username === this.bot.username) {
        return;
      }

      if (this.isMessageFromBot(username)) {
        return
      }

      if (message.includes("l$")) {
        let message2 = message.split(' ')
        for (let i = 0; i < message2.length; i++) {
          if (message2[i].startsWith('l$')) {
            const temp = message2[i]
            let link = stufDecode(message2[i])
            message2 = message.replace(temp, link)
            if (link.endsWith(".jpg") || link.endsWith(".png") || link.endsWith(".jpeg") || link.endsWith(".webp") || link.endsWith(".gif")) {
              if(link.includes("img.azael.moe")){
                link = link.replace(/https:\/\/img\.azael\.moe\//gm,"https://img.azael.moe/r/")
              }
              this.minecraft.broadcastTextEmbed({
                username: username,
                message: message2.replace(link, ""),
                url: link,
                guildRank: guildRank,
              })
              return;
            } else {
              this.minecraft.broadcastTextEmbed({
                username: username,
                message: message2,
                guildRank: guildRank,
              })
              return;
            }
          }
        }
  
      }
      if (this.isSoopyMessage(message)) {
        const regex = /<ItemSharing:(\d+)>/g;
        if (regex.test(message)) {
          const itemNumber = message.match(regex);
          const newmessage = message.replace(itemNumber, "")
          const overflow = message
          const newitemNumber = itemNumber.toString().replace("<ItemSharing:", "").replace(">", "")
          getItemLore(newitemNumber).then(responseurl => {
            this.minecraft.broadcastTextEmbed({
              username: username,
              message: newmessage,
              guildRank: guildRank,
              url: responseurl,
              overflow: overflow.replace(itemNumber,stufEncode(responseurl))
            })
            return this.bot.chat(`/gc ${username}: ${responseurl}`)
          })
        }
      }
      this.minecraft.broadcastMessage({
        fullMessage: colouredMessage,
        chat: chatType,
        chatType,
        username,
        rank,
        guildRank,
        message,
        color: 0x2A2A2A,
      });
    }

    if (this.isCommand(match.groups.message)) {
      return this.command.handle(match.groups.username, match.groups.message);
    }
  }

  isDiscordMessage(message) {
    return chatParsing.isDiscordMessage(message);
  }

  isCommand(message) {
    return chatParsing.isCommand(message, config.minecraft.bot.prefix);
  }

  getCommandData(message) {
    return chatParsing.getCommandData(message);
  }

  getRankColor(message) {
    return chatParsing.getRankColor(message);
  }

  isMessageFromBot(username) {
    return predicates.isMessageFromBot(username);
  }

  isAlreadyBlacklistedMessage(message) {
    return predicates.isAlreadyBlacklistedMessage(message);
  }
  isBlacklistRemovedMessage(message) {
    return predicates.isBlacklistRemovedMessage(message);
  }

  isBlacklistMessage(message) {
    return predicates.isBlacklistMessage(message);
  }

  isGuildMessage(message) {
    return predicates.isGuildMessage(message);
  }

  isOfficerMessage(message) {
    return predicates.isOfficerMessage(message);
  }

  isGuildQuestCompletion(message) {
    return predicates.isGuildQuestCompletion(message);
  }

  isLoginMessage(message) {
    return predicates.isLoginMessage(message);
  }

  isLogoutMessage(message) {
    return predicates.isLogoutMessage(message);
  }

  isJoinMessage(message) {
    return predicates.isJoinMessage(message);
  }

  isLeaveMessage(message) {
    return predicates.isLeaveMessage(message);
  }

  isKickMessage(message) {
    return predicates.isKickMessage(message);
  }

  isPartyMessage(message) {
    return predicates.isPartyMessage(message);
  }

  isPromotionMessage(message) {
    return predicates.isPromotionMessage(message);
  }

  isDemotionMessage(message) {
    return predicates.isDemotionMessage(message);
  }

  isRequestMessage(message) {
    return predicates.isRequestMessage(message);
  }

  isBlockedMessage(message) {
    return predicates.isBlockedMessage(message);
  }

  isRepeatMessage(message) {
    return predicates.isRepeatMessage(message);
  }

  isNoPermission(message) {
    return predicates.isNoPermission(message);
  }

  isIncorrectUsage(message) {
    return predicates.isIncorrectUsage(message);
  }

  isSoopyMessage(message) {
    return predicates.isSoopyMessage(message);
  }

  isOnlineInvite(message) {
    return predicates.isOnlineInvite(message);
  }

  isOfflineInvite(message) {
    return predicates.isOfflineInvite(message);
  }

  isFailedInvite(message) {
    return predicates.isFailedInvite(message);
  }

  isUserMuteMessage(message) {
    return predicates.isUserMuteMessage(message);
  }

  isUserUnmuteMessage(message) {
    return predicates.isUserUnmuteMessage(message);
  }

  isCannotMuteMoreThanOneMonth(message) {
    return predicates.isCannotMuteMoreThanOneMonth(message);
  }

  isGuildMuteMessage(message) {
    return predicates.isGuildMuteMessage(message);
  }
  isLogMessage(message) {
    const regex = /^[A-Z][a-z]{2} \d{2} \d{4} \d{2}:\d{2} [A-Z]{3}:/gm;    
    if (regex.test(message)) {
      retsu += message +"\n"
    }
    if(message.includes("-----------------------------------------------------")){
      return retsu
    }
  }
  isGuildUnmuteMessage(message) {
    return predicates.isGuildUnmuteMessage(message);
  }

  isSetrankFail(message) {
    return predicates.isSetrankFail(message);
  }

  isAlreadyMuted(message) {
    return predicates.isAlreadyMuted(message);
  }

  isNotInGuild(message) {
    return predicates.isNotInGuild(message);
  }

  isLowestRank(message) {
    return predicates.isLowestRank(message);
  }

  isAlreadyHasRank(message) {
    return predicates.isAlreadyHasRank(message);
  }

  isLobbyJoinMessage(message) {
    return predicates.isLobbyJoinMessage(message);
  }

  isTooFast(message) {
    return predicates.isTooFast(message);
  }

  isMuted(message) {
    return predicates.isMuted(message);
  }

  isPlayerNotFound(message) {
    return predicates.isPlayerNotFound(message);
  }

  isGuildLevelUpMessage(message) {
    return predicates.isGuildLevelUpMessage(message);
  }

  minecraftChatColorToHex(color) {
    return predicates.minecraftChatColorToHex(color);
  }
  async updateUser(player) {
    try {
      if (isUuid(player) === false) {
        player = await getUUID(player);
      }

      if (config.verification.enabled === false) {
        return;
      }

      const linkedData = readFileSync("data/linked.json");
      if (linkedData === undefined) {
        return;
      }
      const linked = JSON.parse(linkedData);
      if (linked === undefined) {
        return;
      }

      const linkedUser = Object.values(linked).find((u) => player)
      if (linkedUser === undefined) {
        return;
      }

      const user = await guild.members.fetch(linkedUser);
      await updateRolesCommand.execute(null, user);
    } catch {
      //
    }
  }
}

module.exports = StateHandler;
