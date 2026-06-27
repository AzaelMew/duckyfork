const { replaceAllRanks, replaceVariables } = require("../../contracts/helperFunctions.js");

const { getLatestProfile } = require("../../../API/functions/getLatestProfile.js");
const updateRolesCommand = require("../../discord/commands/updateCommand.js");
const delay = (ms) => new Promise((resolve) => setTimeout(resolve, ms));
const hypixel = require("../../contracts/API/HypixelRebornAPI.js");
const { getUUID } = require("../../contracts/API/mowojangAPI.js");
const eventHandler = require("../../contracts/EventHandler.js");
const { isUuid } = require("../../../API/utils/uuid.js");
const messages = require("../../../messages.json");
const { EmbedBuilder } = require("discord.js");
const config = require("../../../config.json");
const Logger = require("../../Logger.js");
const { readFileSync } = require("fs");
const fs = require('fs');
const { getItemLore } = require("./loreRenderer.js");
const { encode: stufEncode, decode: stufDecode } = require("./stufCodec.js");
const chatParsing = require("./chatParsing.js");
const predicates = require("./messagePredicates.js");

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

    if (this.isRequestMessage(message)) {
      const username = replaceAllRanks(
        message.split(" has")[0].replaceAll("-----------------------------------------------------\n", ""),
      );
      const uuid = await getUUID(username);
      if (config.minecraft.guildRequirements.enabled) {
        const output = await Promise.all([getLatestProfile(uuid)]);
        let newlvl = 0
        const blacklist = fs.readFileSync('./src/blacklist.txt', "utf-8")
        if (!blacklist.includes(uuid)) {
          for (let b = 0; b < Object.keys(output[0].profiles).length; b++) {
            const profile = output[0].profiles[b]
            if (newlvl < profile.members[uuid].leveling?.experience) {
              newlvl = profile.members[uuid].leveling?.experience
            }
          }
          let meetRequirements = false;
          const skyblockLevel = newlvl / 100 ?? 0;

          if (
            skyblockLevel > config.minecraft.guildRequirements.requirements.skyblockLevel &&
            config.minecraft.guildRequirements.requirements.skyblockLevel > 0
          ) {
            meetRequirements = true;
          }
          console.log(
            `/oc [STATCHECK] ${username}${meetRequirements ? "meets" : "doesn't meet"} the requirements. SB Level: ${skyblockLevel.toLocaleString()}`,
          )
          bot.chat(
            `/oc [STATCHECK] ${username}${meetRequirements ? "meets" : "doesn't meet"} the requirements. SB Level: ${skyblockLevel.toLocaleString()}`,
          );
          await delay(1000);

          if (meetRequirements === true) {
            if (config.minecraft.guildRequirements.autoAccept === true) {
              bot.chat(`/guild accept ${username}`);
            }

            const statsEmbed = new EmbedBuilder()
              .setColor(2067276)
              .setTitle(`${username} has requested to join the Guild!`)
              .setDescription(`Skyblock level: ${skyblockLevel.toLocaleString()}`)

              .setThumbnail(`https://minotar.net/helm/${username}.png`)

            await client.channels.cache.get(`${config.discord.channels.loggingChannel}`).send({ embeds: [statsEmbed] });
          }
        } else {
          bot.chat(
            `/oc ${username} is blacklisted from the guild, do not accept.`,
          );
          const statsEmbed = new EmbedBuilder()
              .setColor(2067276)
              .setTitle(`${username} has been blocked from joining the Guild!`)
              .setDescription(`Make sure not to accept this person. They are blacklisted.`)

              .setThumbnail(`https://minotar.net/helm/${username}.png`)

            await client.channels.cache.get(`${config.discord.channels.officerChannel}`).send({ embeds: [statsEmbed] });
        }
      }
    }

    if (this.isLoginMessage(message)) {
      if (config.discord.other.joinMessage === true) {
        const username = message.split(">")[1].trim().split("joined.")[0].trim();
        return this.minecraft.broadcastPlayerToggle({
          fullMessage: colouredMessage,
          username: username,
          message: replaceVariables(messages.loginMessage, { username }),
          color: 2067276,
          channel: "Guild",
        });
      }
    }

    if (this.isLogoutMessage(message)) {
      if (config.discord.other.joinMessage === true) {
        const username = message.split(">")[1].trim().split("left.")[0].trim();
        return this.minecraft.broadcastPlayerToggle({
          fullMessage: colouredMessage,
          username: username,
          message: replaceVariables(messages.logoutMessage, { username }),
          color: 15548997,
          channel: "Guild",
        });
      }
    }

    if (this.isJoinMessage(message)) {
      const username = message
        .replace(/\[(.*?)\]/g, "")
        .trim()
        .split(/ +/g)[0];
      await delay(1000);
      bot.chat(
        `/gc ${replaceVariables(messages.guildJoinMessage, {
          prefix: config.minecraft.bot.prefix,
        })}`,
      );
      await this.updateUser(username);
      return [
        this.minecraft.broadcastHeadedEmbed({
          message: replaceVariables(messages.joinMessage, { username }),
          title: `Member Joined`,
          icon: `https://mc-heads.net/avatar/${username}`,
          color: 2067276,
          channel: "Guild",
        }),
      ];
    }

    if (this.isLeaveMessage(message)) {
      const username = message
        .replace(/\[(.*?)\]/g, "")
        .trim()
        .split(/ +/g)[0];
      await this.updateUser(username);

      return [


        this.minecraft.broadcastHeadedEmbed({
          message: replaceVariables(messages.leaveMessage, { username }),
          title: `Member Left`,
          icon: `https://mc-heads.net/avatar/${username}`,
          color: 15548997,
          channel: "Guild",
        }),
      ];
    }

    if (this.isKickMessage(message)) {
      const username = message
        .replace(/\[(.*?)\]/g, "")
        .trim()
        .split(/ +/g)[0];
      await this.updateUser(username);

      return [

        this.minecraft.broadcastHeadedEmbed({
          message: replaceVariables(messages.kickMessage, { username }),
          title: `Member Kicked`,
          icon: `https://mc-heads.net/avatar/${username}`,
          color: 15548997,
          channel: "Guild",
        }),
      ];
    }

    if (this.isPromotionMessage(message)) {
      const username = message
        .replace(/\[(.*?)\]/g, "")
        .trim()
        .split(/ +/g)[0];
      const rank = message
        .replace(/\[(.*?)\]/g, "")
        .trim()
        .split(" to ")
        .pop()
        .trim();
      await this.updateUser(username);

      return [
        this.minecraft.broadcastCleanEmbed({
          message: replaceVariables(messages.promotionMessage, {
            username,
            rank,
          }),
          color: 2067276,
          channel: "Guild",
        }),

      ];
    }

    if (this.isDemotionMessage(message)) {
      const username = message
        .replace(/\[(.*?)\]/g, "")
        .trim()
        .split(/ +/g)[0];
      const rank = message
        .replace(/\[(.*?)\]/g, "")
        .trim()
        .split(" to ")
        .pop()
        .trim();
      await this.updateUser(username);

      return [
        this.minecraft.broadcastCleanEmbed({
          message: replaceVariables(messages.demotionMessage, {
            username,
            rank,
          }),
          color: 15548997,
          channel: "Guild",
        }),

      ];
    }

    if (this.isCannotMuteMoreThanOneMonth(message)) {
      return this.minecraft.broadcastCleanEmbed({
        message: messages.cannotMuteMoreThanOneMonthMessage,
        color: 15548997,
        channel: "Guild",
      });
    }

    if (this.isBlockedMessage(message)) {
      const blockedMsg = message.match(/".+"/g)[0].slice(1, -1);
      return this.minecraft.broadcastCleanEmbed({
        message: replaceVariables(messages.messageBlockedByHypixel, {
          message: blockedMsg,
        }),
        color: 15548997,
        channel: "Guild",
      });
    }

    if (this.isRepeatMessage(message)) {
      return client.channels.cache.get(config.discord.channels.guildChatChannel).send({
        embeds: [
          {
            color: 15548997,
            description: messages.repeatMessage,
          },
        ],
      });
    }

    if (this.isNoPermission(message)) {
      return this.minecraft.broadcastCleanEmbed({
        message: messages.noPermissionMessage,
        color: 15548997,
        channel: "Guild",
      });
    }

    if (this.isMuted(message)) {
      const formattedMessage = message.split(" ").slice(1).join(" ");
      this.minecraft.broadcastHeadedEmbed({
        message: formattedMessage.charAt(0).toUpperCase() + formattedMessage.slice(1),

        title: `Bot is currently muted for a Major Chat infraction.`,
        color: 15548997,
        channel: "Guild",
      });
    }

    if (this.isIncorrectUsage(message)) {
      return this.minecraft.broadcastCleanEmbed({
        message: message.split("'").join("`"),
        color: 15548997,
        channel: "Guild",
      });
    }
    if (this.isLogMessage(message)) {
      const mes = retsu.replaceAll("_", "\\_");
      retsu = "";
      return this.minecraft.broadcastOfficerCommand({ message: mes, color: 0x47F049 })
    }
    if (this.isAlreadyBlacklistedMessage(message)) {
      return this.minecraft.broadcastHeadedEmbed({
        message: messages.alreadyBlacklistedMessage,
        title: `Blacklist`,
        color: 2067276,
        channel: "Guild",
      });
    }

    if (this.isBlacklistMessage(message)) {
      const username = message.split(" ")[1];

      return [
        this.minecraft.broadcastHeadedEmbed({
          message: replaceVariables(messages.blacklistMessage, {
            username,
          }),
          title: `Blacklist`,
          color: 2067276,
          channel: "Guild",
        }),

      ];
    }

    if (this.isBlacklistRemovedMessage(message)) {
      const username = message.split(" ")[1];
      return [
        this.minecraft.broadcastHeadedEmbed({
          message: replaceVariables(messages.blacklistRemoveMessage, {
            username,
          }),
          title: `Blacklist`,
          color: 2067276,
          channel: "Guild",
        }),

      ];
    }

    if (this.isOnlineInvite(message)) {
      const username = message
        .replace(/\[(.*?)\]/g, "")
        .trim()
        .split(/ +/g)[2];
      return [
        this.minecraft.broadcastCleanEmbed({
          message: replaceVariables(messages.onlineInvite, { username }),
          color: 2067276,
          channel: "Guild",
        }),

      ];
    }

    if (this.isOfflineInvite(message)) {
      const username = message
        .replace(/\[(.*?)\]/g, "")
        .trim()
        .split(/ +/g)[6]
        .match(/\w+/g)[0];
      return [
        this.minecraft.broadcastCleanEmbed({
          message: replaceVariables(messages.offlineInvite, { username }),
          color: 2067276,
          channel: "Guild",
        }),

      ];
    }

    if (this.isFailedInvite(message)) {
      return [
        this.minecraft.broadcastCleanEmbed({
          message: message.replace(/\[(.*?)\]/g, "").trim(),
          color: 15548997,
          channel: "Guild",
        }),

      ];
    }

    if (this.isGuildMuteMessage(message)) {
      const time = message
        .replace(/\[(.*?)\]/g, "")
        .trim()
        .split(/ +/g)[7];
      return [
        this.minecraft.broadcastCleanEmbed({
          message: replaceVariables(messages.guildMuteMessage, { time }),
          color: 15548997,
          channel: "Guild",
        }),

      ];
    }

    if (this.isGuildUnmuteMessage(message)) {
      return [
        this.minecraft.broadcastCleanEmbed({
          message: messages.guildUnmuteMessage,
          color: 2067276,
          channel: "Guild",
        }),

      ];
    }

    if (this.isUserMuteMessage(message)) {
      const username = message
        .replace(/\[(.*?)\]/g, "")
        .trim()
        .split(/ +/g)[3]
        .replace(/[^\w]+/g, "");
      const time = message
        .replace(/\[(.*?)\]/g, "")
        .trim()
        .split(/ +/g)[5];
      return [
        this.minecraft.broadcastCleanEmbed({
          message: replaceVariables(messages.userMuteMessage, {
            username,
            time,
          }),
          color: 15548997,
          channel: "Guild",
        }),
      ];
    }

    if (this.isUserUnmuteMessage(message)) {
      const username = message
        .replace(/\[(.*?)\]/g, "")
        .trim()
        .split(/ +/g)[3];
      return [
        this.minecraft.broadcastCleanEmbed({
          message: replaceVariables(messages.userUnmuteMessage, {
            username,
          }),
          color: 2067276,
          channel: "Guild",
        }),

      ];
    }

    if (this.isSetrankFail(message)) {
      return this.minecraft.broadcastCleanEmbed({
        message: messages.setrankFailMessage,
        color: 15548997,
        channel: "Guild",
      });
    }

    if (this.isGuildQuestCompletion(message)) {
      this.minecraft.broadcastHeadedEmbed({
        title: "Guild Quest Completion",
        message: message,
        color: 15844367,
        channel: "Guild",
      });
    }

    if (this.isAlreadyMuted(message)) {
      return this.minecraft.broadcastCleanEmbed({
        message: messages.alreadyMutedMessage,
        color: 15548997,
        channel: "Guild",
      });
    }

    if (this.isNotInGuild(message)) {
      const username = message
        .replace(/\[(.*?)\]/g, "")
        .trim()
        .split(" ")[0];
      return this.minecraft.broadcastCleanEmbed({
        message: replaceVariables(messages.notInGuildMessage, {
          username,
        }),
        color: 15548997,
        channel: "Guild",
      });
    }

    if (this.isLowestRank(message)) {
      const username = message
        .replace(/\[(.*?)\]/g, "")
        .trim()
        .split(" ")[0];
      return this.minecraft.broadcastCleanEmbed({
        message: replaceVariables(messages.lowestRankMessage, {
          username,
        }),
        color: 15548997,
        channel: "Guild",
      });
    }

    if (this.isAlreadyHasRank(message)) {
      return this.minecraft.broadcastCleanEmbed({
        message: messages.alreadyHasRankMessage,
        color: 15548997,
        channel: "Guild",
      });
    }

    if (this.isTooFast(message)) {
      return Logger.warnMessage(message);
    }

    if (this.isPlayerNotFound(message)) {
      const username = message.split(" ")[8].slice(1, -1);
      return this.minecraft.broadcastCleanEmbed({
        message: replaceVariables(messages.playerNotFoundMessage, {
          username,
        }),
        color: 15548997,
        channel: "Guild",
      });
    }

    if (this.isGuildLevelUpMessage(message)) {
      const level = message
        .replace(/\[(.*?)\]/g, "")
        .trim()
        .split(/ +/g)[5];
      return this.minecraft.broadcastCleanEmbed({
        message: replaceVariables(messages.guildLevelUpMessage, { level }),
        color: 16766720,
        channel: "Guild",
      });
    }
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
