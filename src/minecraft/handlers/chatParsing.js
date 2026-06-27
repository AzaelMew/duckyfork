const DISCORD_MESSAGE_REGEX = /^(?<username>(?!https?:\/\/)[^\s»:>]+)\s*[»:>]\s*(?<message>.*)/;
const COMMAND_DATA_REGEX = /^(?<player>[^\s»:>\s]+(?:\s+[^\s»:>\s]+)*)\s*[»:>\s]\s*(?<command>.*)/;
const RANK_COLOR_REGEX = /§\w*\[(\w*[a-zA-Z0-9]+§?\w*(?:\+{0,2})?§?\w*)\] /g;

function isDiscordMessage(message) {
  if (message.includes("<ItemSharing")) {
    return false;
  }

  const match = message.match(DISCORD_MESSAGE_REGEX);
  if (match && ["Party", "Guild", "Officer"].includes(match.groups.username)) {
    return false;
  }

  return DISCORD_MESSAGE_REGEX.test(message);
}

function buildCommandRegex(prefix) {
  return new RegExp(`^(?<prefix>[${prefix}-])(?<command>\\S+)(?:\\s+(?<args>.+))?\\s*$`);
}

function isCommand(message, prefix) {
  const regex = buildCommandRegex(prefix);

  if (regex.test(message) === false) {
    const match = message.match(DISCORD_MESSAGE_REGEX);
    if (match === null || match.groups.message === undefined) {
      return false;
    }

    return regex.test(match.groups.message);
  }

  return regex.test(message);
}

function getCommandData(message) {
  const match = message.match(COMMAND_DATA_REGEX);
  if (match === null) {
    return {};
  }

  return match.groups;
}

function getRankColor(message) {
  const match = message.match(RANK_COLOR_REGEX);
  if (match) {
    const color = match[0]
      .match(/§(\w)/g)
      .filter((value, index, self) => self.indexOf(value) === index)
      .at(-1);

    return color.slice(1);
  }

  return "7";
}

module.exports = {
  buildCommandRegex,
  getCommandData,
  getRankColor,
  isCommand,
  isDiscordMessage,
};
