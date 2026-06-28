const axios = require("axios");
const ImgurAnonymousUploader = require("imgur-anonymous-uploader");
const config = require("../../../config.json");
const { encode } = require("../handlers/stufCodec.js");

const uploader = new ImgurAnonymousUploader(process.env.IMGUR_CLIENT_ID || config.minecraft.API.imgurClientId);

async function uploadRemoteImage(imageUrl) {
  const imageResponse = await axios.get(imageUrl, { responseType: "arraybuffer" });
  return uploader.uploadBuffer(imageResponse.data);
}

async function fetchUploadedImageUrl({ apiUrl, extractImageUrl, failureMessage }) {
  try {
    const response = await axios.get(apiUrl);
    const imageUrl = extractImageUrl(response.data);
    const uploadResponse = await uploadRemoteImage(imageUrl);

    return uploadResponse.url || failureMessage;
  } catch (error) {
    console.error("Image command failed", error.message);
    return failureMessage;
  }
}

function broadcastAnimalImage(command, username, imageUrl) {
  command.send(`/gc ${encode(imageUrl)}`);
  command.minecraft.broadcastNewImage({
    username,
    image: `${imageUrl}`,
    icon: `https://www.mc-heads.net/avatar/${username}`,
  });
}

module.exports = {
  broadcastAnimalImage,
  fetchUploadedImageUrl,
  uploadRemoteImage,
};
