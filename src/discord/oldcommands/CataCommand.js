const DiscordCommand = require('../../contracts/DiscordCommand.js')

const axios = require("axios");
const { buildProfileApiUrl } = require("../../contracts/API/profileApi.js");

async function getUUIDFromUsername(username) {
  if (!(/^[a-zA-Z0-9_]{2,16}$/mg.test(username))) {
    return "Error"
  }
  else {
    const { data } = await axios.get('https://api.mojang.com/users/profiles/minecraft/' + username)
    return data.id
  }
}
async function getDungeonFromUsername(username) {
  return await getDungeonFromUUID(await getUUIDFromUsername(username))
}
async function getDungeonFromUUID(name) {
  try {
    if (name == undefined) {
      name = "a"
    }
    if (name == "f03695547707486ab2308518f04102f7") return
    const { data } = await axios.get(buildProfileApiUrl(`v1/profiles/${name}`));
    let lvl = data.data[0].dungeons?.catacombs?.skill?.levelWithProgress
    if(lvl == 50){
      const total = data.data[0].dungeons?.catacombs?.skill?.totalXp;
      const newNum = total - 569809640
      const overflow = newNum/200000000
      lvl = lvl + overflow
    }
    const h = data.data[0].dungeons?.classes?.healer?.levelWithProgress
    const m = data.data[0].dungeons?.classes?.mage?.levelWithProgress
    const b = data.data[0].dungeons?.classes?.berserk?.levelWithProgress
    const a = data.data[0].dungeons?.classes?.archer?.levelWithProgress
    const t = data.data[0].dungeons?.classes?.tank?.levelWithProgress
    const av = ((h + m + b + a + t) / 5)
    const secrets = data.data[0].talismans.secrets
    const stats = "˚**Cata**:\n➣ " + lvl.toFixed(2) + "˚ **;Average**:\n➣ " + av.toFixed(2) + "˚ **;Archer**:\n➣ " + a.toFixed(2) + "˚ **;Berserk**:\n➣ " + b.toFixed(2) + "˚ **;Healer**:\n➣ " + h.toFixed(2) + "˚ **;Mage**:\n➣ " + m.toFixed(2) + "˚ **;Tank**:\n➣ " + t.toFixed(2) +"˚ **;Secrets**:\n➣ " + secrets
    return stats

  }
  catch (error) {
    return `[ERROR] ${error.response.data.reason}`
  }
}
class CatacombsCommand extends DiscordCommand {
  constructor(discord) {
      super(discord)
    this.permission = "all"

      this.name = 'cata'
      this.description = "Says users dungeon stats"
    }

  onCommand(message) {
  
    const args = this.getArgs(message)
    const user = args.shift()
    getDungeonFromUsername(user).then(stats => {
      if(stats.includes("[ERROR]")){
        this.sendMinecraftMessage(`/gc ${stats}`)
        message.channel.send({
          embeds: [{
            description: stats,
            color: 0x2A2A2A,
            timestamp: new Date(),
            footer: {
              text: "BOT",
            },
            author: {
              name: `${user}'s cata`,
              icon_url: 'https://www.mc-heads.net/avatar/' + user,
            },
          }],
        })
      }
      else{
      this.sendMinecraftMessage(`/gc ${user}'s cata: ${stats.replaceAll("*", "").replaceAll("\n➣", "").replaceAll("\n", "").replaceAll(";", "").replaceAll("¨", "˚")}`)
      message.channel.send({
        embeds: [{
          description: stats.replaceAll(";", "\n").replaceAll(":","").replaceAll("˚",""),
          color: 0x2A2A2A,
          timestamp: new Date(),
          footer: {
            text: "BOT",
          },
          author: {
            name: `${user}'s cata`,
            icon_url: 'https://www.mc-heads.net/avatar/' + user,
          },
        }],
      })
    }
    })
  }
}

module.exports = CatacombsCommand
