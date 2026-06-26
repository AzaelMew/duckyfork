const DiscordCommand = require('../../contracts/DiscordCommand');
const axios = require('axios');
const ImgurAnonymousUploader = require('imgur-anonymous-uploader');

const uploader = new ImgurAnonymousUploader("318214bc4f4717f");



async function upload(imageUrl) {
    try {
        // Get the image data from the URL
        const imageResponse = await axios.get(imageUrl, { responseType: 'arraybuffer' });

        // Upload the image data to Imgur
        const response = await uploader.uploadBuffer(imageResponse.data)
        return response;
    } catch (error) {
        console.error("Upload Failed", error.message);
        throw error; // Rethrow the error for the caller to handle
    }
}

async function imgurID(url) {
    try {
        // Fetch data from the provided URL
        const response = await axios.get(url);
        const imageDataArray = response.data; // Array of image data objects

        // Extract the URL of the first image object
        const imageUrl = imageDataArray.url;

        // Upload the image to Imgur
        const imageLink = await upload(imageUrl);
        return imageLink.url; // Return the uploaded image link
    } catch (error) {
        console.error("imgurID Failed", error.message);
        return null; // or handle error appropriately
    }
}
function charInc(str, int) {
  const charSet = "abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789";
  let incrementedStr = '';
  for (let i = 0; i < str.length; i++) {
    const char = str[i];
    const index = charSet.indexOf(char);

    if (index == -1) {
      incrementedStr += char;
    } else {
      let offset = index + int
      while(offset >= charSet.length){
        offset -= charSet.length
      }
      while(offset < 0){
        offset += charSet.length
      }
      const nextChar = charSet[offset];
      incrementedStr += nextChar;
    }
  }
  return incrementedStr;
}
async function getCatPic() {
    try {
        const imgurIDValue = await imgurID("https://random-d.uk/api/v2/random");
        if (imgurIDValue) {
          console.log(imgurIDValue)
            return imgurIDValue;
        } else {
            return "Failed to get Imgur ID for cat picture, try again in a few seconds";
        }
    } catch (error) {
        console.error("getCatPic Failed", error.message);
        return "Failed to get cat picture"; // or handle error appropriately
    }
}



class DuckCommand extends DiscordCommand {
    constructor(discord) {
        super(discord)
        this.permission = "all"

        this.name = "duck";
        this.aliases = ["ducky", "ducks", "duckysougly", "duckysolucky"];
        this.description = "Random image of a ducks.";
        this.options = [];
    }

    onCommand(message) {
        
        getCatPic().then(cat => {
          message.channel.send({
            embeds: [{
              image: {
                url: cat,
              },
              color: 0x2A2A2A,
              timestamp: new Date(),
              footer: {
                text: "BOT",
              },
            }],
          })
        })
    }
}

module.exports = DuckCommand;