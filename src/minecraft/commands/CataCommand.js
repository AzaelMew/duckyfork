const minecraftCommand = require("../../contracts/minecraftCommand.js");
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
    const { data } = await axios.get(buildProfileApiUrl(`v1/profiles/${name}`))
    let lvl = data.data[0].dungeons?.catacombs?.skill?.levelWithProgress || 0
    if (lvl == 50) {
      const total = data.data[0].dungeons?.catacombs?.skill?.totalXp;
      const newNum = total - 569809640
      const overflow = newNum / 200000000
      lvl = lvl + overflow
    }
    const h = data.data[0].dungeons?.classes?.healer?.levelWithProgress || 0
    const m = data.data[0].dungeons?.classes?.mage?.levelWithProgress || 0
    const b = data.data[0].dungeons?.classes?.berserk?.levelWithProgress || 0
    const a = data.data[0].dungeons?.classes?.archer?.levelWithProgress || 0
    const t = data.data[0].dungeons?.classes?.tank?.levelWithProgress || 0
    const av = ((h + m + b + a + t) / 5)
    const secrets = data.data[0].talismans.secrets

    const stats = "˚**Cata**:\n➣ " + lvl.toFixed(2) + "˚ **;Average**:\n➣ " + av.toFixed(2) + "˚ **;Archer**:\n➣ " + a.toFixed(2) + "˚ **;Berserk**:\n➣ " + b.toFixed(2) + "˚ **;Healer**:\n➣ " + h.toFixed(2) + "˚ **;Mage**:\n➣ " + m.toFixed(2) + "˚ **;Tank**:\n➣ " + t.toFixed(2)+"˚ **;Secrets**:\n➣ " + secrets
  return stats;

  }
  catch (error) {
    return `[ERROR] ${error.response.data.reason}`
  }
}
class CatacombsCommand extends minecraftCommand {
  constructor(minecraft) {
    super(minecraft)

    this.name = 'cata'
    this.description = "Says users dungeon stats"
  }

  async onCommand(username, message) {
    

    const args = message.split(" ")
    if (message.endsWith("!cata")) {
      getDungeonFromUsername(username).then(stats => {
        if (stats.includes("[ERROR]")) {
          this.send(`/gc ${stats}`)
        }
        else {
          this.send(`/gc ${username}'s cata: ${stats.replaceAll("*", "").replaceAll("\n➣", "").replaceAll("\n", "").replaceAll(";", "").replaceAll("¨", "˚")}`)
          this.minecraft.broadcastCommandEmbed({ username: `${username}'s cata`, message: `${stats.replaceAll(";", "\n").replaceAll(":", "").replaceAll("˚", "")}` })
        }
      })
    }
    else {
      getDungeonFromUsername(args[1]).then(stats => {
        if (stats.includes("[ERROR]")) {
          this.send(`/gc ${stats}`)
        }
        else {
          this.send(`/gc ${args[1]}'s cata: ${stats.replaceAll("*", "").replaceAll("\n➣", "").replaceAll("\n", "").replaceAll(";", "")}`)
          this.minecraft.broadcastCommandEmbed({ username: `${args[1]}'s cata`, message: `${stats.replaceAll(";", "\n").replaceAll(":", "").replaceAll("˚", "")}` })
        }
      })
    }
  }
}

module.exports = CatacombsCommand
