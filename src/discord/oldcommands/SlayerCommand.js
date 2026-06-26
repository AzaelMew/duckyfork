const DiscordCommand = require('../../contracts/DiscordCommand')

const config = require("../../../config.json");
const axios = require("axios");
const fs = require('fs');

function numberWithCommas(x) {
  if(x>999815672){
    x = x.toString().split(".")[0]
    x = x.toString().slice(0, -6) + "815672";
  }
  else{
    x = x.toString().split(".")[0]
  }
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
async function getSlayerFromUser(username) {
  return await getSlayerFromUUID(await getUUIDFromUsername(username))
}
async function getSlayerFromUUID(name){
    try{
      if (name == undefined){
        name = "a"
      }
	if (name == "f03695547707486ab2308518f04102f7") return
      const { data } = await axios.get('http://192.168.0.7:3000/v1/profiles/'+name+'?key=77ac89bad625453facaa36457eb3cf5c')
    const wslayerEXP = data.data[0]?.slayer?.wolf.xp
    const zslayerEXP = data.data[0]?.slayer?.zombie.xp
    const sslayerEXP = data.data[0]?.slayer?.spider.xp
    const eslayerEXP = data.data[0]?.slayer?.enderman.xp
    const bslayerEXP = data.data[0]?.slayer?.blaze.xp
    const vslayerEXP = data.data[0]?.slayer?.vampire.xp
    const slayerEXP = numberWithCommas(wslayerEXP+zslayerEXP+sslayerEXP+eslayerEXP+bslayerEXP+vslayerEXP)
    const wslayerLVL = data.data[0]?.slayer?.wolf.level
    const zslayerLVL = data.data[0]?.slayer?.zombie.level
    const sslayerLVL = data.data[0]?.slayer?.spider.level
    const eslayerLVL = data.data[0]?.slayer?.enderman.level
    const bslayerLVL = data.data[0]?.slayer?.blaze.level
    const vslayerLVL = data.data[0]?.slayer?.vampire.level
    const stats = `˚**Total Slayer EXP**:\n➣  ${slayerEXP}; **Zombie level**:\n➣  ${zslayerLVL} - ${numberWithCommas(zslayerEXP)}xp; **Spider level**:\n➣  ${sslayerLVL} - ${numberWithCommas(sslayerEXP)}xp; **Wolf level**:\n➣  ${wslayerLVL} - ${numberWithCommas(wslayerEXP)}xp; **Enderman level**:\n➣  ${eslayerLVL} - ${numberWithCommas(eslayerEXP)}xp; **Blaze level**:\n➣  ${bslayerLVL} - ${numberWithCommas(bslayerEXP)}xp; **Vampire level**:\n➣  ${vslayerLVL} - ${numberWithCommas(vslayerEXP)}xp`
    return stats
}
catch (error) {
  return `[ERROR] ${error.response.data.reason}`
}
}

class SlayerCommand extends DiscordCommand {
    constructor(discord) {
      super(discord)
      this.permission = "all"
      this.name = 'slayer'
      this.aliases = ["slayers"]
      this.description = "Says users slayers"
    }
  
  onCommand(message) {
    
    const args = this.getArgs(message)
    const user = args.shift()
    getSlayerFromUser(user).then(stats => {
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
      else{
        this.sendMinecraftMessage(`/gc ${user}'s slayers: ${stats.replaceAll("*", "").replaceAll("\n➣", "").replaceAll("\n", "").replaceAll(";", "˚").replaceAll("¨", "˚")}`)
        message.channel.send({
          embeds: [{
            description: stats.replaceAll(";", "\n").replaceAll(":","").replaceAll("˚",""),
            color: 0x2A2A2A,
            timestamp: new Date(),
            footer: {
              text: "BOT",
            },
            author: {
              name: `${user}'s slayers`,
              icon_url: 'https://www.mc-heads.net/avatar/' + user,
            },
          }],
        })
      }
    })
  }
  }
  
  module.exports = SlayerCommand
