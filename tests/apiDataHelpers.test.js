jest.mock("axios", () => ({ get: jest.fn() }));
jest.mock("../src/contracts/API/mowojangAPI.js", () => ({ getUUID: jest.fn() }));

const axios = require("axios");

describe("SkyBlock API helper errors", () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it("throws Error objects when latest profile player lookup fails", async () => {
    axios.get
      .mockResolvedValueOnce({ data: { success: true, player: null } })
      .mockResolvedValueOnce({ data: { success: true, profiles: [] } });

    const { getLatestProfile } = require("../API/functions/getLatestProfile.js");

    await expect(getLatestProfile("1234567890abcdef1234567890abcdef")).rejects.toThrow(
      "Player not found. It looks like this player has never joined the Hypixel.",
    );
  });

  it("throws Error objects when latest profile requests fail", async () => {
    axios.get.mockRejectedValue({ response: { data: { cause: "bad api response" } } });

    const { getLatestProfile } = require("../API/functions/getLatestProfile.js");

    await expect(getLatestProfile("1234567890abcdef1234567890abcdee")).rejects.toThrow("bad api response");
  });

  it("throws Error objects when garden API response is unsuccessful", async () => {
    axios.get.mockResolvedValue({ data: { success: false } });

    const { getGarden } = require("../API/functions/getGarden.js");

    await expect(getGarden("profile-id")).rejects.toThrow("Request to Hypixel API failed. Please try again!");
  });

  it("throws Error objects when museum API response is unsuccessful", async () => {
    axios.get.mockResolvedValue({ data: { success: false } });

    const { getMuseum } = require("../API/functions/getMuseum.js");

    await expect(getMuseum("profile-id", "uuid")).rejects.toThrow("Request to Hypixel API failed. Please try again!");
  });
});

describe("word helper errors", () => {
  it("throws an Error when no word exists for a requested length", () => {
    const { getRandomWord } = require("../src/minecraft/constants/words.js");

    expect(() => getRandomWord(999)).toThrow("No words found with the 999 characters.");
  });
});
