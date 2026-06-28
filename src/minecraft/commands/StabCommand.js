const minecraftCommand = require("../../contracts/minecraftCommand.js");
const axios = require("axios");
const fs = require('fs');
const config = require("../../../config.json");
const filename = 'lastCalledTime.txt'
async function getStab() {
    return new Promise((resolve, reject) => {
        try {
            axios.get('https://waifu.it/api/v4/stab', {headers: {
                Authorization: config.minecraft.API.waifu?.token,
            }})
                .then(response => {
                    const data = response.data;
                    fs.readFile(filename, 'utf8', (err, fileData) => {
                        if (err) reject(err);
                        const lastRunTime = parseInt(fileData) || 0;
                        const currentTime = new Date().getTime();
                        const fiveSecondsPassed = currentTime - lastRunTime >= 5000;

                        if (fiveSecondsPassed) {
                            fs.writeFile(filename, currentTime.toString(), () => {
                                // Resolve with the first image URL
                                if (data.url) {
                                    resolve(data.url);
                                } else {
                                    reject("Invalid data format or no image URL found");
                                }
                            });
                        } else {
                            resolve("Please wait 5 seconds before running this command again");
                        }
                    });
                })
                .catch(error => {
                    reject(error);
                });
        } catch (error) {
            reject(error);
        }
    });
}

class StabCommand extends minecraftCommand {
  constructor(minecraft) {
    super(minecraft)

    this.name = 'stab'
    this.aliases = []
    this.description = 'Replies with `User has stabbed target!` to the user'
  }
  //      onFuckEmbedBroadcast({ username, message, url}) {

  onCommand(username, message) {
    const target = message.split(" ").slice(1).join(" ");
    getStab().then(a => {
        this.send(`/gc ${username} has stabbed ${target}!`)
        this.minecraft.broadcastFuckEmbed({ username: username, message: `Has stabbed ${target}`,url:a })
    }).catch(error => {
        this.send(`/gc [ERROR] ${error.message ?? error}`);
    })


  }
}

module.exports = StabCommand
