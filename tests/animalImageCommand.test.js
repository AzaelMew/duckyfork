jest.mock("axios", () => ({ get: jest.fn() }));
jest.mock("imgur-anonymous-uploader", () => jest.fn());

const axios = require("axios");
const ImgurAnonymousUploader = require("imgur-anonymous-uploader");

const uploadBuffer = jest.fn();
ImgurAnonymousUploader.mockImplementation(() => ({ uploadBuffer }));

const {
  broadcastAnimalImage,
  fetchUploadedImageUrl,
} = require("../src/minecraft/commands/animalImageCommand.js");

describe("animal image command helpers", () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it("fetches a remote image and uploads it to Imgur", async () => {
    axios.get
      .mockResolvedValueOnce({ data: { image: "https://example.com/cat.png" } })
      .mockResolvedValueOnce({ data: Buffer.from("image") });
    uploadBuffer.mockResolvedValue({ url: "https://imgur.example/cat.png" });

    await expect(fetchUploadedImageUrl({
      apiUrl: "https://api.example/cat",
      extractImageUrl: (data) => data.image,
      failureMessage: "failed",
    })).resolves.toBe("https://imgur.example/cat.png");

    expect(axios.get).toHaveBeenNthCalledWith(1, "https://api.example/cat");
    expect(axios.get).toHaveBeenNthCalledWith(2, "https://example.com/cat.png", { responseType: "arraybuffer" });
    expect(uploadBuffer).toHaveBeenCalledWith(Buffer.from("image"));
  });

  it("returns the failure message if fetching or uploading fails", async () => {
    jest.spyOn(console, "error").mockImplementation(() => {});
    axios.get.mockRejectedValue(new Error("network down"));

    await expect(fetchUploadedImageUrl({
      apiUrl: "https://api.example/cat",
      extractImageUrl: (data) => data.image,
      failureMessage: "failed",
    })).resolves.toBe("failed");

    console.error.mockRestore();
  });

  it("broadcasts uploaded animal image URLs in guild chat and Discord", () => {
    const command = {
      send: jest.fn(),
      minecraft: {
        broadcastNewImage: jest.fn(),
      },
    };

    broadcastAnimalImage(command, "Player", "https://imgur.example/cat.png");

    expect(command.send).toHaveBeenCalledWith(expect.stringMatching(/^\/gc l\$/));
    expect(command.minecraft.broadcastNewImage).toHaveBeenCalledWith({
      username: "Player",
      image: "https://imgur.example/cat.png",
      icon: "https://www.mc-heads.net/avatar/Player",
    });
  });
});
