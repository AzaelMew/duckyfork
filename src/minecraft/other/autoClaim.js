const minecraftCommand = require("../../contracts/minecraftCommand.js");
const config = require("../../../config.json");
const axios = require("axios");
const eventBOT = new minecraftCommand(bot);
const schedule = require('node-schedule');
const { rankFromSkyBlockExperience } = require("../../contracts/rankRequirements.js");
let ini = []

// Autoclaim
async function getUUIDFromUsername(username) {
    if (!(/^[a-zA-Z0-9_]{2,16}$/mg.test(username))) {
        return "Error"
    }
    else {
        const { data } = await axios.get('https://api.mojang.com/users/profiles/minecraft/' + username)
        return data.id
    }
}
async function getUsernameFromUUID(uuid) {
    const { data } = await axios.get('https://sessionserver.mojang.com/session/minecraft/profile/' + uuid)
    const username = data.name
    return username
}
async function getRolesFromUUID(uuid) {
    try {
        if (uuid == undefined) {
            uuid = "a"
        }
        const { data } = await axios.get(`https://api.hypixel.net/v2/guild?key=${config.minecraft.API.hypixelAPIkey}&player=` + uuid)
        try {
            if (data.guild.name_lower != "bakacord") {
                const ret = "This player is not in our guild."
                return ret
            }
        }
        catch {
            const ret = "Please confirm the name of the player you're trying to look up."
            return ret
        }
        if (data.guild.name_lower != "bakacord") {
            const ret = "This player is not in our guild."
            return ret
        }
        else {
            ini = [];
            for (let i = 0; i < data.guild.members.length + 1; i++) {
                await new Promise(resolve => setTimeout(resolve, 250));
                if (i <= data.guild.members.length - 1) {
                    let joined = data?.guild.members[i]?.joined
                    joined = new Date(joined).toLocaleString()
                    const newData = data.guild.members[i];
                    const expValue = Object.values(newData.expHistory)

                    const total = expValue[0] + expValue[1] + expValue[2] + expValue[3] + expValue[4] + expValue[5] + expValue[6]
                    const xp = total
                    try {
                        getRank(data.guild.members[i].uuid, data.guild.members[i].rank, xp)
                    }
                    catch {
                        console.log("Well something fucked up..")
                    }
                }
                else if (i == data.guild.members.length) {
                    for (let s = 0; s < 100; s++) {
                        await new Promise(resolve => setTimeout(resolve, 50));
                        if (s == 100) {
                            return
                        }
                    }
                }
            }
        }
    }
    catch (error) {
        const e = error.message
        if (e.includes("status code 500")) {
            return "Error has occured"
        }
        if (e.includes("status code 404")) {
            return "Error has occured"
        }
        else {
            return error
        }
    }
}
async function getRank(uuid, rank, xp) {
    const { data } = await axios.get(`https://api.hypixel.net/v2/skyblock/profiles?key=${config.minecraft.API.hypixelAPIkey}&uuid=${uuid}`)
    const name = await getUsernameFromUUID(uuid)
    let newlvl = 0
    for (let b = 0; b < Object.keys(data.profiles).length; b++) {
        if (newlvl < data.profiles[b]?.members[uuid]?.leveling?.experience) {
            newlvl = data.profiles[b]?.members[uuid]?.leveling?.experience
        }
    }

    if (rank == "Baka") return;
    if (rank == "Guild Master") return;

    const requiredRank = rankFromSkyBlockExperience(newlvl);
    if (rank == requiredRank) return;
    ini.push(`${name} ${requiredRank}`);
}
async function getRolesFromUsername(username) {
    return await getRolesFromUUID(await getUUIDFromUsername(username))
}


// Specify the time when you want the code to run
const ClaimTime = '00 20 * * *'; // Example: Run at 14:30 (2:30 PM)

// Schedule the task
schedule.scheduleJob(ClaimTime, () => {
    getRolesFromUsername("shana_splatoon").then(a => {
        const interval = 750; // how much time should the delay between two iterations be (in milliseconds)?
        for (let index = 0; index < ini.length; ++index) {
            const el = ini[index]
            setTimeout(() => {
                eventBOT.send(`/g setrank ${el}`)
            }, index * interval);
        }
    })
});