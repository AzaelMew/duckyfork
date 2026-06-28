describe("shared API helpers", () => {
  beforeEach(() => {
    jest.resetModules();
    jest.clearAllMocks();
  });

  it("turns Mowojang 404 lookups into Error objects with stable messages", async () => {
    jest.doMock("axios", () => ({
      get: jest.fn().mockRejectedValue({ response: { data: "Not found" } }),
    }));

    const { getUUID, getUsername, resolveUsernameOrUUID } = require("../src/contracts/API/mowojangAPI.js");

    await expect(getUUID("MissingPlayer")).rejects.toThrow("Invalid username.");
    await expect(getUsername("missing-uuid")).rejects.toThrow("Invalid UUID.");
    await expect(resolveUsernameOrUUID("missing")).rejects.toThrow("Invalid Username Or UUID.");
  });

  it("turns invalid Mowojang response bodies into Error objects", async () => {
    jest.doMock("axios", () => ({
      get: jest.fn().mockResolvedValue({ data: { errorMessage: "Invalid input" } }),
    }));

    const { getUUID } = require("../src/contracts/API/mowojangAPI.js");

    await expect(getUUID("bad input")).rejects.toThrow("Invalid input");
  });

  it("does not dump Imgur upload responses when uploads fail", async () => {
    const uploadBuffer = jest.fn().mockResolvedValue({ error: "no url returned" });
    const ImgurAnonymousUploader = jest.fn().mockImplementation(() => ({ uploadBuffer }));
    jest.doMock("imgur-anonymous-uploader", () => ImgurAnonymousUploader);

    const consoleLog = jest.spyOn(console, "log").mockImplementation(() => {});
    const { uploadImage } = require("../src/contracts/API/imgurAPI.js");

    await expect(uploadImage(Buffer.from("image"))).rejects.toThrow(
      "An error occured while uploading the image. Please try again later.",
    );
    expect(consoleLog).not.toHaveBeenCalled();

    consoleLog.mockRestore();
  });
});
