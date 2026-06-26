const minecraftCommand = require("../../contracts/minecraftCommand.js");
const config = require("../../../config.json");
const axios = require("axios");

async function translate(a,b,text){
    if(a.length != 2){
        const translated = "Invalid Format, use ISO language codes"
        return translated
    }
    if(b.length != 2){
        const translated = "Invalid Format, use ISO language codes"
        return translated
    }
    try{
        const { data } = await axios.get(`https://translate.googleapis.com/translate_a/single?client=gtx&sl=${a}&tl=${b}&dt=t&q=${text}`)
        const translated = data[0][0][0]
        return translated
    }
    catch{
        const translated = "Error"
        return translated
    }    
    
}

class TranslateCommand extends minecraftCommand {
  constructor(minecraft) {
    super(minecraft)

    this.name = 'translate'
    this.aliases = ["trans"]
    this.description = 'Translates shit'
  }

  async onCommand(username, message) {
    const args = message.split(" ")
    message = message.replace(args[0], "")
    message = message.replace(args[1], "")
    message = message.replace(args[2], "")
    translate(args[1],args[2],message).then(translated=>{
        this.send(`/gc ${translated}`)
      })
  }
}

module.exports = TranslateCommand
