const minecraftCommand = require('../../contracts/minecraftCommand.js');
const axios = require('axios');
const ImgurAnonymousUploader = require('imgur-anonymous-uploader');
const config = require("../../../config.json");

const uploader = new ImgurAnonymousUploader(process.env.IMGUR_CLIENT_ID || config.minecraft.API.imgurClientId);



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
function Encode(url) {
  let encoded = "l$"
  if (url.startsWith('http://')) {
    encoded += 'h';
    url = url.slice(7); // Remove the 'http://' part
  } else if (url.startsWith('https://')) {
    encoded += 'H';
    url = url.slice(8); // Remove the 'https://' part
  }

  if (url.endsWith('.png')) {
    encoded += '1';
    url = url.slice(0, -4); // Remove the '.png' part
  } else if (url.endsWith('.jpg')) {
    encoded += '2';
    url = url.slice(0, -4); // Remove the '.jpg' part
  } else if (url.endsWith('.jpeg')) {
    encoded += '3';
    url = url.slice(0, -5); // Remove the '.jpeg' part
  } else if (url.endsWith('.gif')) {
    encoded += '4';
    url = url.slice(0, -4); // Remove the '.gif' part
  } else {
    encoded += '0';
  }

  const dotIndices = [];
  for (let i = 0; (i < url.length) && (i <= 8); i++) {
    if (url[i] === '.') {
      dotIndices.push(i);
      if (dotIndices.length === 9) break; // Stop after 9 dots
    }
  }

  let first9 = url.substring(0, 9)
  const then = url.substring(9).replace(/\./g, '^');
  first9 = first9.replace(/\./g, '');
  const shifted = charInc(first9 + then, 1)

  encoded += dotIndices.map(index => index.toString()).join('') + '|';
  encoded += shifted


  return encoded;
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



class CatCommand extends minecraftCommand {
    constructor(minecraft) {
        super(minecraft)

        this.name = "duck";
        this.aliases = ["ducky", "ducks", "duckysougly", "duckysolucky"];
        this.description = "Random image of a ducks.";
        this.options = [];
    }

    async onCommand(username, message) {
        
        const cat = await getCatPic();
        this.send(`/gc ${Encode(cat)}`)
        this.minecraft.broadcastNewImage({ username: username, image: `${cat}`, icon: 'https://www.mc-heads.net/avatar/' + username })
    }
}

module.exports = CatCommand;