/**
 * Chat message relay handler extracted from ChatHandler.onMessage().
 *
 * Handles the final stage of message processing: after all guild event
 * handlers have been tried, this module parses chat messages using regex,
 * handles STuF link decoding, Soopy item sharing, and broadcasts the
 * message to Discord, then dispatches commands.
 */

const config = require("../../../config.json");
const { getItemLore } = require("./loreRenderer.js");
const { encode: stufEncode, decode: stufDecode } = require("./stufCodec.js");
const chatParsing = require("./chatParsing.js");
const predicates = require("./messagePredicates.js");

const IMAGE_EXTENSIONS = [".jpg", ".png", ".jpeg", ".webp", ".gif"];

function buildRegex() {
  return config.discord.other.messageMode === "minecraft"
    ? /^(?<chatType>§[0-9a-fA-F](Guild|Officer)) > (?<rank>§[0-9a-fA-F](?:\[.*?\])?)?\s*(?<username>[^§\s]+)\s*(?:(?<guildRank>§[0-9a-fA-F](?:\[.*?\])?))?\s*§f: (?<message>.*)/
    : /^(?<chatType>\w+) > (?:(?:\[(?<rank>[^\]]+)\] )?(?:(?<username>\w+)(?: \[(?<guildRank>[^\]]+)\])?: )?)?(?<message>.+)$/;
}

function isImageLink(link) {
  return IMAGE_EXTENSIONS.some((ext) => link.endsWith(ext));
}

function rewriteAzaelUrl(link) {
  if (link.includes("img.azael.moe")) {
    return link.replace(/https:\/\/img\.azael\.moe\//gm, "https://img.azael.moe/r/");
  }
  return link;
}

/**
 * Handle STuF-encoded links in chat messages.
 * Returns true if the message was handled (contained a link).
 */
function handleStufLinks(message, username, guildRank, ctx) {
  if (!message.includes("l$")) return false;

  const words = message.split(" ");
  for (let i = 0; i < words.length; i++) {
    if (words[i].startsWith("l$")) {
      const temp = words[i];
      let link = stufDecode(words[i]);
      const message2 = message.replace(temp, link);

      if (isImageLink(link)) {
        link = rewriteAzaelUrl(link);
        ctx.minecraft.broadcastTextEmbed({
          username,
          message: message2.replace(link, ""),
          url: link,
          guildRank,
        });
      } else {
        ctx.minecraft.broadcastTextEmbed({
          username,
          message: message2,
          guildRank,
        });
      }
      return true;
    }
  }
  return false;
}

/**
 * Handle Soopy item-sharing messages.
 * Returns true if the message was handled.
 */
function handleSoopyMessage(message, username, guildRank, ctx) {
  const soopyResult = predicates.isSoopyMessage(message);
  if (!soopyResult) return false;

  const regex = /<ItemSharing:(\d+)>/g;
  if (!regex.test(message)) return false;

  // Reset lastIndex after test()
  regex.lastIndex = 0;

  const itemNumber = message.match(regex);
  const newmessage = message.replace(itemNumber, "");
  const overflow = message;
  const newitemNumber = itemNumber.toString().replace("<ItemSharing:", "").replace(">", "");

  getItemLore(newitemNumber).then((responseurl) => {
    ctx.minecraft.broadcastTextEmbed({
      username,
      message: newmessage,
      guildRank,
      url: responseurl,
      overflow: overflow.replace(itemNumber, stufEncode(responseurl)),
    });
    return ctx.bot.chat(`/gc ${username}: ${responseurl}`);
  });

  return true;
}

/**
 * Process a chat message after guild event handlers have been tried.
 * Parses the message with regex, handles special cases (STuF links,
 * Soopy items), broadcasts to Discord, and dispatches commands.
 *
 * Returns true if the message was fully processed.
 */
function processChatMessage(message, colouredMessage, ctx) {
  const regex = buildRegex();
  const source = config.discord.other.messageMode === "minecraft" ? colouredMessage : message;
  const match = source.match(regex);

  if (!match) return false;

  // If this is NOT a Discord-relayed message, handle MC chat
  if (chatParsing.isDiscordMessage(match.groups.message) === false) {
    const { chatType, rank, username, guildRank = "[Member]", message: msgContent } = match.groups;

    // Skip replying-to messages from the bot itself
    if (msgContent.includes("replying to") && username === ctx.bot.username) {
      return true;
    }

    // Skip the bot's own messages
    if (ctx.bot.username === username) {
      return true;
    }

    // Try STuF link handling
    if (handleStufLinks(msgContent, username, guildRank, ctx)) {
      return true;
    }

    // Try Soopy item sharing
    if (handleSoopyMessage(msgContent, username, guildRank, ctx)) {
      return true;
    }

    // Normal broadcast
    ctx.minecraft.broadcastMessage({
      fullMessage: colouredMessage,
      chat: chatType,
      chatType,
      username,
      rank,
      guildRank,
      message: msgContent,
      color: 0x2A2A2A,
    });
  }

  // Command dispatch
  if (chatParsing.isCommand(match.groups.message, config.minecraft.bot.prefix)) {
    ctx.command.handle(match.groups.username, match.groups.message);
    return true;
  }

  return false;
}

module.exports = {
  processChatMessage,
  handleStufLinks,
  handleSoopyMessage,
  buildRegex,
  isImageLink,
  rewriteAzaelUrl,
};
