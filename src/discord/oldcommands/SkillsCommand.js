const DiscordCommand = require('../../contracts/DiscordCommand.js')

const axios = require("axios");
const { buildProfileApiUrl } = require("../../contracts/API/profileApi.js");

function round(value, precision) {
  var multiplier = Math.pow(10, precision || 0);
  return Math.round(value * multiplier) / multiplier;
}
async function getUUIDFromUsername(username) {
  if (!(/^[a-zA-Z0-9_]{2,16}$/mg.test(username))) {
    return "Error"
  }
  else {
    const { data } = await axios.get('https://api.mojang.com/users/profiles/minecraft/' + username)
    return data.id
  }
}
async function getSkillsFromUsername(username) {
  return await getSkillsFromUUID(await getUUIDFromUsername(username))
}
async function getSkillsFromUUID(name) {
  try {
    if (name == undefined) {
      name = "a"
    }
    if (name == "f03695547707486ab2308518f04102f7") return
    const { data } = await axios.get(buildProfileApiUrl(`v1/profiles/${name}`))

    const farming = data.data[0]?.skills?.farming.level
    const mining = data.data[0]?.skills?.mining.level
    const combat = data.data[0]?.skills?.combat.level
    const foraging = data.data[0]?.skills?.foraging.level
    const fishing = data.data[0]?.skills?.fishing.level
    const enchant = data.data[0]?.skills?.enchanting.level
    const alch = data.data[0]?.skills?.alchemy.level
    const carp = data.data[0]?.skills?.carpentry.level
    const rune = data.data[0]?.skills?.runecrafting.level
    const soci = data.data[0]?.skills?.social.level
    const taming = data.data[0]?.skills?.taming.level

    const sa = round((farming + mining + combat + foraging + fishing + enchant + alch + taming + carp) / 9, 1)

    const skills = `**Skill Avg**:\n➣ ${sa}; **Farm**:\n➣ ${farming}; **Mine**:\n➣ ${mining}; **Comb**:\n➣ ${combat}; **Forage**:\n➣ ${foraging}; **Fish**:\n➣ ${fishing}; **Ench**:\n➣ ${enchant}; **Alch**:\n➣ ${alch}; **Carp**:\n➣ ${carp}; **Rune**:\n➣ ${rune}; **Soci**:\n➣ ${soci}; **Taming**:\n➣ ${taming}; `
    return skills.replace(/\*\*(\w+)/g, '**˚$1');
  }
  catch (error) {
    return `[ERROR] ${error.response.data.reason}`
  }
}



class SkillsCommand extends DiscordCommand {
  constructor(discord) {
    super(discord)
    this.permission = "all"

    this.name = 'skills'
    this.description = `Checks user's skills`
  }

  onCommand(message) {
  
    const args = this.getArgs(message)
    const user = args.shift()
    getSkillsFromUsername(user).then(skills => {
      if(skills.includes("[ERROR]")){
        this.sendMinecraftMessage(`/gc ${skills}`)
        message.channel.send({
          embeds: [{
            description: skills,
            color: 0x2A2A2A,
            timestamp: new Date(),
            footer: {
              text: "BOT",
            },
            author: {
              name: `${user}'s skills`,
              icon_url: 'https://www.mc-heads.net/avatar/' + user,
            },
          }],
        })
      }
      else{
      this.sendMinecraftMessage(`/gc ${user}'s skills: ${skills.replaceAll(";", "").replaceAll("*", "").replaceAll("\n➣", "").replaceAll("\n", "")}`)
      message.channel.send({
        embeds: [{
          description: skills.replaceAll("; ", "\n").replaceAll(":", "").replaceAll("˚","").replaceAll("¨", "\n").replace("˚", "").replace("Skill Avg","Skill Average").replace("Farm","Farming").replace("Mine","Mining").replace("Comb","Combat").replace("Forage","Foraging").replace("Fish","Fishing").replace("Ench","Enchanting").replace("Alch","Alchemy").replace("Carp","Carpentry").replace("Rune","Runecrafting").replace("Soci","Social"),
          color: 0x2A2A2A,
          timestamp: new Date(),
          footer: {
            text: "BOT",
          },
          author: {
            name: `${user}'s skills`,
            icon_url: 'https://www.mc-heads.net/avatar/' + user,
          },
        }],
      })
    }
    })
  }
}

module.exports = SkillsCommand
