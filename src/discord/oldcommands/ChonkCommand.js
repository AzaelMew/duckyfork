const DiscordCommand = require('../../contracts/DiscordCommand.js')



class ChonkCommand extends DiscordCommand {
  constructor(discord) {
    super(discord)
    this.permission = "all"

    this.name = 'chonk'
    this.description = 'bigrat'
  }

  onCommand(message) {

        message.channel.send({
          embeds: [{
            image: {
              url: "https://bigrat.monster/media/bigrat.jpg",
            },
            color: 0x2A2A2A,
            timestamp: new Date(),
            footer: {
              text: "BOT",
            },
          }],
        })
      }
    }
  


module.exports = ChonkCommand