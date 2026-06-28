const DiscordCommand = require('../../contracts/DiscordCommand.js')

const config = require("../../../config.json");

function splitArrayThreeWays(arr) {
  const len = arr.length;
  const partSize1 = Math.ceil(len / 4);
  const partSize2 = Math.ceil((len - partSize1) / 3);
  const partSize3 = Math.ceil((len - partSize1 - partSize2) / 2);
  
  const firstPart = arr.slice(0, partSize1);
  const secondPart = arr.slice(partSize1, partSize1 + partSize2);
  const thirdPart = arr.slice(partSize1 + partSize2, partSize1 + partSize2 + partSize3);
  const fourthPart = arr.slice(partSize1 + partSize2 + partSize3);

  return [firstPart, secondPart, thirdPart, fourthPart];
}

class HelpCommand extends DiscordCommand {
  constructor(discord) {
    super(discord)
    this.permission = "all"
    this.name = 'help'
    this.aliases = ['h', 'info']
    this.description = 'Shows this help menu'
  }

  onCommand(message) {

    const discordCommands = []
    const minecraftCommands = []
    const staffCommands = []
    this.discord.messageHandler.oldcommand.oldcommands.forEach(command => {
      if(command.permission != "all"){
        staffCommands.push(`\`!${command.name}\`: ${command.description}\n`)
      }
      else{
        discordCommands.push(`\`!${command.name}\`: ${command.description}\n`)
      }
    })

    this.discord.app.minecraft.chatHandler.command.commands.forEach(command => {
      minecraftCommands.push(`\`!${command.name}\`: ${command.description}\n`)
    })
    const splitMC = splitArrayThreeWays(minecraftCommands)
    const dcMid = discordCommands.length / 2
    const dcFirstHalf = discordCommands.slice(0, dcMid);
    const dcSecondHalf = discordCommands.slice(dcMid);

    const args = this.getArgs(message)
    const user = args.shift()
    if(!user){
      message.channel.send({
        embeds: [{
          title: 'Bridge Commands',
          description: 'Chat with people in-game and gain access to a variety of commands to use!\n\n',
          fields: [
            {
              name: 'For discord commands',
              value: "Do the following command: `!help discord`"
            },
            {
              name: 'For minecraft commands',
              value: "Do the following command: `!help minecraft`"
            },
            {
              name: 'For slash commands',
              value: "Do the following command: `/help`"
            },
            {
              name: `Info`,
              value: [
                `Prefix: \`${config.discord.commands.prefix}\``,
                `Guild Channel: <#${config.discord.channels.guildChatChannel}>`,
                `Command Role: <@&${config.discord.commands.commandRole}>`,
              ].join('\n'),
            },
          ],
          color: 0x2eebf4,
          footer: {
            text: 'Made by Azael'
          },
          timestamp: new Date()
        }], 
      })
    }
    else if (user.toLowerCase()=="discord"){
      message.channel.send({
        embeds: [{
          title: 'Bridge Commands',
          description: 'Chat with people in-game and gain access to a variety of commands to use!\n\n',
          fields: [
            {
              name: 'Discord Commands #1',
              value: `These commands can only be used in this channel.\n\n${dcFirstHalf.join("")}`
            },
            {
              name: 'Discord Commands #2',
              value: `${dcSecondHalf.join("")}`
            },
            {
              name: `Info`,
              value: [
                `Prefix: \`${config.discord.commands.prefix}\``,
                `Guild Channel: <#${config.discord.channels.guildChatChannel}>`,
                `Command Role: <@&${config.discord.commands.commandRole}>`,
              ].join('\n'),
            },
          ],
          color: 0x2eebf4,
          footer: {
            text: 'Made by Azael'
          },
          timestamp: new Date()
        }], 
      })
    }
    else if(user.toLowerCase()=="minecraft"){
      message.channel.send({
        embeds: [{
          title: 'Bridge Commands',
          description: 'Chat with people in-game and gain access to a variety of commands to use!\n\n',
          fields: [
            {
              name: 'Minecraft Commands #1',
              value: `These commands can only be used through guild chat in-game.\n\n${splitMC[0].join("")}`
            },
            {
              name: 'Minecraft Commands #2',
              value: `${splitMC[1].join("")}`
            },
            {
              name: 'Minecraft Commands #3',
              value: `${splitMC[2].join("")}`
            },
            {
              name: 'Minecraft Commands #4',
              value: `${splitMC[3].join("")}`
            },
            {
              name: `Info`,
              value: [
                `Prefix: \`${config.discord.commands.prefix}\``,
                `Guild Channel: <#${config.discord.channels.guildChatChannel}>`,
                `Command Role: <@&${config.discord.commands.commandRole}>`,
              ].join('\n'),
            },
          ],
          color: 0x2eebf4,
          footer: {
            text: 'Made by Azael'
          },
          timestamp: new Date()
        }], 
      })
    }
    return
  }
}

module.exports = HelpCommand
