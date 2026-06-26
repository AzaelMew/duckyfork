const minecraftCommand = require("../../contracts/minecraftCommand.js");
const config = require("../../../config.json");
const axios = require("axios");
const fs = require('fs');

function numberWithCommas(x) {
  if (x > 999815672) {
    x = x.toString().split(".")[0]
    x = x.toString().slice(0, -6) + "815672";
  }
  else {
    x = x.toString().split(".")[0]
  }
  return x.toString().replace(/\B(?=(\d{3})+(?!\d))/g, ",");
}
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
    const uuid = data.id
    const user = username
    return data.id
  }
}
async function getStatsFromUsername(username, profile) {
  return await getStatsFromUUID(await getUUIDFromUsername(username), profile)
}
async function getStatsFromUUID(name, profile) {
    if (name == undefined) {
      name = "a"
    }
    if (profile == undefined) {
      profile = "a"
    }
    if (name == "f03695547707486ab2308518f04102f7") return
    const { data } = await axios.get('http://192.168.0.7:3000/v1/profiles/' + name + '?key=77ac89bad625453facaa36457eb3cf5c')
    console.log(data)
    for (i = 0; i < Object.keys(data.data).length; i++) {
      if (data.data[i].name.toLowerCase() == profile.toLowerCase()) {
        const nw = numberWithCommas(data.data[i].networth.networth)
        const farming = data.data[i]?.skills?.farming.level
        const mining = data.data[i]?.skills?.mining.level
        const combat = data.data[i]?.skills?.combat.level
        const foraging = data.data[i]?.skills?.foraging.level
        const fishing = data.data[i]?.skills?.fishing.level
        const enchant = data.data[i]?.skills?.enchanting.level
        const alch = data.data[i]?.skills?.alchemy.level
        const taming = data.data[i]?.skills?.taming.level
        const carp = data.data[i]?.skills?.carpentry.level
        const sa = round((farming + mining + combat + foraging + fishing + enchant + alch + taming + carp) / 9, 1)
        let cata = data.data[i].dungeons?.catacombs?.skill?.levelWithProgress || 0
        if (cata == 50) {
          const total = data.data[i].dungeons?.catacombs?.skill?.totalXp;
          const newNum = total - 569809640
          const overflow = newNum / 200000000
          cata = cata + overflow
        }
        const wslayer = data.data[i]?.slayer?.wolf.xp
        const zslayer = data.data[i]?.slayer?.zombie.xp
        const sslayer = data.data[i]?.slayer?.spider.xp
        const eslayer = data.data[i]?.slayer?.enderman.xp
        const bslayer = data.data[i]?.slayer?.blaze.xp
        const vslayer = data.data[i]?.slayer?.vampire.xp
        let sblvl = data.data[i]?.sblevel
        sblvl = sblvl.toString().split(".")
        const slayer = numberWithCommas(wslayer + zslayer + sslayer + eslayer + bslayer + vslayer)
        const stats = `**On ${profile}:** \n**Skyblock Level:** \n➣ ${sblvl[0]}; **Skill Avg:** \n➣ ${sa}; **Slayer:** \n➣ ${slayer}; **Cata:** \n➣ ${cata.toFixed(2)}; **Networth:** \n➣ $${nw};`
        return stats
      }
      else if (i == Object.keys(data.data).length - 1) {
        const nw = numberWithCommas(data.data[0].networth.networth)
        const farming = data.data[0]?.skills?.farming.level
        const mining = data.data[0]?.skills?.mining.level
        const combat = data.data[0]?.skills?.combat.level
        const foraging = data.data[0]?.skills?.foraging.level
        const fishing = data.data[0]?.skills?.fishing.level
        const enchant = data.data[0]?.skills?.enchanting.level
        const alch = data.data[0]?.skills?.alchemy.level
        const taming = data.data[0]?.skills?.taming.level
        const carp = data.data[0]?.skills?.carpentry.level
        const sa = round((farming + mining + combat + foraging + fishing + enchant + alch + taming + carp) / 9, 1)
        let cata = data.data[0].dungeons?.catacombs?.skill?.levelWithProgress || 0
        if (cata == 50) {
          const total = data.data[0].dungeons?.catacombs?.skill?.totalXp;
          const newNum = total - 569809640
          const overflow = newNum / 200000000
          cata = cata + overflow
        }
        const wslayer = data.data[0]?.slayer?.wolf.xp
        const zslayer = data.data[0]?.slayer?.zombie.xp
        const sslayer = data.data[0]?.slayer?.spider.xp
        const eslayer = data.data[0]?.slayer?.enderman.xp
        const bslayer = data.data[0]?.slayer?.blaze.xp
        const vslayer = data.data[0]?.slayer?.vampire.xp
        let sblvl = data.data[0]?.sblevel
        sblvl = sblvl.toString().split(".")
        const mp = data.data[0]?.talismans?.mp

        const slayer = numberWithCommas(wslayer + zslayer + sslayer + eslayer + bslayer + vslayer)
        const stats = `˚**Skyblock Level:** \n➣ ${sblvl[0]}; **Skill Avg:** \n➣ ${sa}; **Slayer:** \n➣ ${slayer}; **Cata:** \n➣ ${cata.toFixed(2)}; **Networth:** \n➣ $${nw}; **Magical Power:** \n➣ ${mp}`
        return stats
      }
    }
}



class StatsCommand extends minecraftCommand {
  constructor(minecraft) {
    super(minecraft)

    this.name = 'stats'

    this.description = "Says users stats"
  }

  async onCommand(username, message) {
    

    const args = message.split(" ")
    if (message.endsWith("!stats")) {
      getStatsFromUsername(username).then(stats => {
        if (stats.includes("[ERROR]")) {
          this.send(`/gc ${stats}`)
        }
        else {
          this.send(`/gc ${username}'s stats: ${stats.replaceAll("*", "").replaceAll("\n➣ ", "").replaceAll("\n", "").replaceAll(";", "˚").replaceAll("¨", "˚")}`)
          this.minecraft.broadcastCommandEmbed({ username: `${username}'s stats`, message: `${stats.replaceAll(";", "\n").replace("˚", "")}` })
        }
      })
    }
    else {
      if (args[2] != undefined) {
        getStatsFromUsername(args[1], args[2]).then(stats => {
          if (stats.includes("[ERROR]")) {
            this.send(`/gc ${stats}`)
          }
          else {
            this.send(`/gc ${args[1]}'s stats: ${stats.replaceAll("*", "").replaceAll("\n➣ ", "").replaceAll("\n", "").replaceAll(";", "˚").replaceAll("¨", "˚")}`)
            this.minecraft.broadcastCommandEmbed({ username: `${args[1]}'s stats`, message: `${stats.replaceAll(";", "\n").replaceAll(":", "").replace("˚", "")}` })
          }
        })
      }
      else {
        getStatsFromUsername(args[1]).then(stats => {
          if (stats.includes("[ERROR]")) {
            this.send(`/gc ${stats}`)
          }
          else {
            this.send(`/gc ${args[1]}'s stats: ${stats.replaceAll("*", "").replaceAll("\n➣ ", "").replaceAll("\n", "").replaceAll(";", "˚").replaceAll("¨", "˚")}`)
            this.minecraft.broadcastCommandEmbed({ username: `${args[1]}'s stats`, message: `${stats.replaceAll(";", "\n").replaceAll(":", "").replace("˚", "")}` })
          }
        })
      }
    }
  }
}

module.exports = StatsCommand
