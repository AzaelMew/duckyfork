const DiscordCommand = require('../../contracts/DiscordCommand')

const config = require("../../../config.json");
const axios = require("axios");

class MuteCommand extends DiscordCommand {
  constructor(discord) {
    super(discord)
    this.permission = "commander"

    this.name = 'mute'
    this.aliases = ['m']
    this.description = 'Mutes the given user for a given amount of time'
  }

  async onCommand(message) {
    const args = this.getArgs(message)
    const user = args.shift()
    const time = args.shift()

    this.sendMinecraftMessage(`/g mute ${user ? user : ''} ${time ? time : ''}`)


  }

}


module.exports = MuteCommand
