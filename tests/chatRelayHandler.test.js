const { describe, it, expect } = require("@jest/globals");

jest.mock("canvas", () => ({
  registerFont: jest.fn(),
  createCanvas: jest.fn(() => ({
    width: 1,
    height: 1,
    getContext: () => ({ font: "", fillStyle: "", measureText: () => ({ width: 10 }), fillRect: jest.fn(), fillText: jest.fn() }),
    toBuffer: () => Buffer.from(""),
  })),
}));
jest.mock("imgur-anonymous-uploader", () => jest.fn().mockImplementation(() => ({ uploadBuffer: jest.fn() })));
jest.mock("../src/discord/commands/updateCommand.js", () => ({}));
jest.mock("../src/contracts/API/HypixelRebornAPI.js", () => ({}));
jest.mock("../src/contracts/API/mowojangAPI.js", () => ({ getUUID: jest.fn() }));

const { isImageLink, rewriteAzaelUrl, handleStufLinks } = require("../src/minecraft/handlers/chatRelayHandler.js");

describe("chat relay handler", () => {
  describe("isImageLink", () => {
    it("detects image extensions", () => {
      expect(isImageLink("https://example.com/photo.jpg")).toBe(true);
      expect(isImageLink("https://example.com/photo.png")).toBe(true);
      expect(isImageLink("https://example.com/photo.gif")).toBe(true);
      expect(isImageLink("https://example.com/photo.jpeg")).toBe(true);
      expect(isImageLink("https://example.com/photo.webp")).toBe(true);
    });

    it("rejects non-image links", () => {
      expect(isImageLink("https://example.com/page.html")).toBe(false);
      expect(isImageLink("https://example.com/data.json")).toBe(false);
    });
  });

  describe("rewriteAzaelUrl", () => {
    it("rewrites azael.moe URLs to include /r/", () => {
      const result = rewriteAzaelUrl("https://img.azael.moe/abc123.png");
      expect(result).toContain("/r/");
      expect(result).toContain("abc123.png");
    });

    it("leaves non-azael URLs unchanged", () => {
      const url = "https://example.com/image.png";
      expect(rewriteAzaelUrl(url)).toBe(url);
    });
  });

  describe("handleStufLinks", () => {
    it("returns false for messages without l$ prefix", () => {
      const ctx = { minecraft: { broadcastTextEmbed: jest.fn() } };
      const result = handleStufLinks("just a regular message", "User", "[Member]", ctx);
      expect(result).toBe(false);
      expect(ctx.minecraft.broadcastTextEmbed).not.toHaveBeenCalled();
    });
  });
});
