const DEFAULT_COLOR = 1752220;
const BOT_EMBED_COLOR = 0x2A2A2A;

function minecraftAvatar(username) {
  return `https://www.mc-heads.net/avatar/${username}`;
}

function isValidHttpUrl(value) {
  if (typeof value !== "string") {
    return false;
  }

  try {
    const url = new URL(value);
    return url.protocol === "http:" || url.protocol === "https:";
  } catch {
    return false;
  }
}

function setImageUrl(embed, url) {
  if (isValidHttpUrl(url)) {
    embed.image = { url };
  }

  return embed;
}

function hexToDec(hex) {
  if (hex === undefined) {
    return DEFAULT_COLOR;
  }

  if (typeof hex === "number") {
    return hex;
  }

  return parseInt(hex.replace("#", ""), 16);
}

function cleanMessage(message) {
  if (message === undefined) {
    return "";
  }

  return message
    .split("\n")
    .map((part) => {
      part = part.trim();
      return part.length === 0 ? "" : `${part.replace(/@(everyone|here)/gi, "").trim()} `;
    })
    .join("");
}

function removeMentions(message) {
  return message.replace(/@/g, "");
}

function extractLinks(message) {
  if (!message || !message.includes("https://")) {
    return null;
  }

  const links = message.match(/https?:\/\/[^\s]+/g);
  return links ? links.join("\n") : null;
}

function stripMinecraftFormatting(value) {
  return value.replace(/§[0-9a-fk-or]/g, "").replace(/^\[|\]$/g, "");
}

function buildMinecraftChatEmbed({ message, color, guildRank, username }) {
  return {
    description: message,
    color: hexToDec(color),
    timestamp: new Date(),
    footer: {
      text: guildRank,
    },
    author: {
      name: username,
      icon_url: minecraftAvatar(username),
    },
  };
}

function buildOfficerEmbed({ message, guildRank, username }) {
  return {
    description: message,
    color: BOT_EMBED_COLOR,
    timestamp: new Date(),
    footer: {
      text: `${guildRank} - Sky`,
    },
    author: {
      name: username,
      icon_url: minecraftAvatar(username),
    },
  };
}

function buildTextImageEmbed({ message, guildRank, username, url }) {
  return setImageUrl({
    description: message,
    color: BOT_EMBED_COLOR,
    timestamp: new Date(),
    footer: {
      text: `${guildRank} - Sky`,
    },
    author: {
      name: username,
      icon_url: minecraftAvatar(username),
    },
  }, url);
}

function buildImageEmbed({ username, url, icon = minecraftAvatar(username), footer }) {
  const embed = {
    description: "",
    color: BOT_EMBED_COLOR,
    timestamp: new Date(),
    author: {
      name: username,
      icon_url: icon,
    },
  };

  if (footer !== undefined) {
    embed.footer = { text: footer };
  }

  return setImageUrl(embed, url);
}

function buildMultiImageEmbeds({ username, urls }) {
  const [first, second, third, fourth] = urls.filter(isValidHttpUrl);

  return [
    setImageUrl({
      type: "rich",
      url: "https://example.com/",
      description: "",
      color: BOT_EMBED_COLOR,
      author: {
        name: username,
        icon_url: minecraftAvatar(username),
      },
    }, fourth),
    setImageUrl({
      url: "https://example.com/",
      description: "",
    }, third),
    setImageUrl({
      url: "https://example.com/",
      description: "",
    }, second),
    setImageUrl({
      url: "https://example.com/",
      description: "",
    }, first),
  ].filter((embed) => embed.image !== undefined);
}

function buildCommandEmbed({ username, message, icon }) {
  const embed = {
    description: message,
    color: BOT_EMBED_COLOR,
    timestamp: new Date(),
    footer: {
      text: "BOT",
    },
  };

  if (username !== undefined) {
    embed.author = {
      name: username,
      icon_url: icon || minecraftAvatar(username.split("'")[0]),
    };
  }

  return embed;
}

function buildPlayerToggleEmbed({ color, message, username }) {
  return {
    color,
    timestamp: new Date(),
    author: {
      name: `${message}`,
      icon_url: minecraftAvatar(username),
    },
  };
}

function buildPlayerToggleWebhookPayload({ color, message, username }) {
  return {
    username: username,
    avatarURL: minecraftAvatar(username),
    embeds: [
      {
        color: color,
        description: `${message}`,
      },
    ],
  };
}

module.exports = {
  BOT_EMBED_COLOR,
  DEFAULT_COLOR,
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
  isValidHttpUrl,
  minecraftAvatar,
  removeMentions,
  stripMinecraftFormatting,
};
