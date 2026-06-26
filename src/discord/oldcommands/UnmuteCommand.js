const DiscordCommand = require('../../contracts/DiscordCommand')

const config = require("../../../config.json");

class UnMuteCommand extends DiscordCommand {
  constructor(discord) {
    super(discord)
    this.permission = "commander"

    this.name = 'unmute'
    this.aliases = ['um']
    this.description = 'Unutes the given user for a given amount of time'
  }

  onCommand(message) {
    const args = this.getArgs(message)
    const user = args.shift()

    this.sendMinecraftMessage(`/g unmute ${user}`)
  }
}

module.exports = UnMuteCommand