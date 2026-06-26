const DiscordCommand = require('../../contracts/DiscordCommand')

const config = require("../../../config.json");
const axios = require("axios");
const fs = require('fs');

function numberWithCommas(x) {
  x = x.toString().split(".")[0]
  return x.toString().replace(/\B(?=(\d{3})+(?!\d))/g, ",");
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
function round(value, precision) {
  var multiplier = Math.pow(10, precision || 0);
  return Math.round(value * multiplier) / multiplier;
}
async function getStatsFromUsername(username, profile) {
  return await getStatsFromUUID(await getUUIDFromUsername(username), profile)
}
async function getStatsFromUUID(name, profile) {
    if (name == undefined) {
      name = "a"
    }
    if (name == "f03695547707486ab2308518f04102f7") return
    if (profile == undefined) {
      profile = "a"
    }
    const { data } = await axios.get('http://192.168.0.7:3000/v1/profiles/' + name + '?key=77ac89bad625453facaa36457eb3cf5c')
    console.log(data.data)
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
          const total = data.data[0].dungeons?.catacombs?.skill?.totalXp;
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

class StatsCommand extends DiscordCommand {
  constructor(discord) {
    super(discord)
    this.permission = "all"

    this.name = 'stats'
    this.description = `Checks user's stats`
  }

  onCommand(message) {
    const args = this.getArgs(message)
    const user = args.shift()
    
    getStatsFromUsername(user).then(stats => {
      if (stats.includes("[ERROR]")) {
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
              name: `${user}'s stats`,
              icon_url: 'https://www.mc-heads.net/avatar/' + user,
            },
          }],
        })
      }
      else {
        this.sendMinecraftMessage(`/gc ${user}'s stats: ${stats.replaceAll("*", "").replaceAll("\n➣ ", "").replaceAll("\n", "").replaceAll(";", "˚").replaceAll("¨", "˚")}`)
        message.channel.send({
          embeds: [{
            description: stats.replaceAll("; ", "\n").replaceAll(":", "").replaceAll("˚",""),
            color: 0x2A2A2A,
            timestamp: new Date(),
            footer: {
              text: "BOT",
            },
            author: {
              name: `${user}'s stats`,
              icon_url: 'https://www.mc-heads.net/avatar/' + user,
            },
          }],
        })
      }
    })
  }
}
module.exports = StatsCommand
