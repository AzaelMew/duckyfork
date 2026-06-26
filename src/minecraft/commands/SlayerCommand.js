const minecraftCommand = require("../../contracts/minecraftCommand.js");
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
  e = error.message
  if(e.includes("status code 500")){
    return "is an Invalid Username"
  }
  if(e.includes("status code 404")){
    return "has no Skyblock Profiles"
  }
  else{
    return error
  }
}
}

class SlayerCommand extends minecraftCommand {
    constructor(minecraft) {
      super(minecraft)
  
      this.name = 'slayer'
      this.aliases = "slayers"

      this.description = "Says users slayers"
    }
  
    async onCommand(username, message) {
  
      const args = message.split(" ")
      if (message.endsWith("!slayer") || message.endsWith("!slayers")){
        getSlayerFromUser(username).then(stats=>{
            this.send(`/gc ${username}'s slayers: ${stats.replaceAll("*", "").replaceAll("\n➣", "").replaceAll("\n", "").replaceAll(";", "˚").replaceAll("¨", "˚")}`)
            this.minecraft.broadcastCommandEmbed({ username: `${username}'s slayers`, message: `${stats.replaceAll(";", "\n").replace("˚", "")}` }) })
    }
      else {
        getSlayerFromUser(args[1]).then(stats=>{
            this.send(`/gc ${args[1]}'s slayers: ${stats.replaceAll("*", "").replaceAll("\n➣", "").replaceAll("\n", "").replaceAll(";", "˚").replaceAll("¨", "˚")}`)
            this.minecraft.broadcastCommandEmbed({ username: `${args[1]}'s slayers`, message: `${stats.replaceAll(";", "\n").replaceAll(":","").replaceAll("˚","").replace("˚", "")}` })})
      }
    }
  }
  
  module.exports = SlayerCommand
