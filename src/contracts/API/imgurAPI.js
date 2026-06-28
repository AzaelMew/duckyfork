const imgur = require('imgur-anonymous-uploader');
const config = require("../../../config.json");

const uploader = new imgur(process.env.IMGUR_CLIENT_ID || config.minecraft.API.imgurClientId);


async function uploadImage(image) {
  const response = await uploader.uploadBuffer(image);

  if (!response.url) {
    // eslint-disable-next-line no-throw-literal
    console.log(response)
    throw new Error("An error occured while uploading the image. Please try again later.");
  }

  return response;
}

module.exports = { uploadImage };
