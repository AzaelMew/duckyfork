const {
  buildCommandEmbed,
  buildImageEmbed,
  buildMinecraftChatEmbed,
  buildMultiImageEmbeds,
  buildOfficerEmbed,
  buildPlayerToggleEmbed,
  buildPlayerToggleWebhookPayload,
  buildTextImageEmbed,
  cleanMessage,
  extractLinks,
  hexToDec,
  isValidHttpUrl,
  minecraftAvatar,
  removeMentions,
  stripMinecraftFormatting,
} = require("../src/discord/broadcastFormatting.js");

describe("discord broadcast formatting", () => {
  it("converts optional hex colors while preserving numeric colors", () => {
    expect(hexToDec()).toBe(1752220);
    expect(hexToDec(123)).toBe(123);
    expect(hexToDec("#2A2A2A")).toBe(0x2A2A2A);
  });

  it("cleans webhook messages without allowing everyone/here mentions", () => {
    expect(cleanMessage(" hello @everyone \n\n @here world ")).toBe("hello world ");
    expect(cleanMessage()).toBe("");
    expect(removeMentions("@everyone hi @here")).toBe("everyone hi here");
  });

  it("extracts links into Discord-friendly newline-separated text", () => {
    expect(extractLinks("hello https://example.com/a and http://example.com/b")).toBe(
      "https://example.com/a\nhttp://example.com/b"
    );
    expect(extractLinks("no links here")).toBeNull();
  });

  it("formats Minecraft rank names for logs", () => {
    expect(stripMinecraftFormatting("§6[MVP++]")).toBe("MVP++");
  });

  it("builds standard Minecraft chat embeds", () => {
    expect(buildMinecraftChatEmbed({
      message: "hello",
      color: "#00ff00",
      guildRank: "Officer",
      username: "Player",
    })).toMatchObject({
      description: "hello",
      color: 0x00ff00,
      footer: { text: "Officer" },
      author: {
        name: "Player",
        icon_url: minecraftAvatar("Player"),
      },
    });
  });

  it("builds common event embeds", () => {
    expect(buildOfficerEmbed({ message: "hi", guildRank: "Officer", username: "Sky" })).toMatchObject({
      description: "hi",
      footer: { text: "Officer - Sky" },
      author: { name: "Sky", icon_url: minecraftAvatar("Sky") },
    });

    expect(buildTextImageEmbed({
      message: "image",
      guildRank: "Member",
      username: "Sky",
      url: "https://example.com/image.png",
    })).toMatchObject({
      description: "image",
      image: { url: "https://example.com/image.png" },
      footer: { text: "Member - Sky" },
    });

    expect(buildImageEmbed({ username: "Sky", url: "https://example.com/a.png", footer: "BOT" })).toMatchObject({
      description: "",
      image: { url: "https://example.com/a.png" },
      footer: { text: "BOT" },
      author: { name: "Sky", icon_url: minecraftAvatar("Sky") },
    });
  });

  it("omits invalid image URLs instead of sending malformed Discord embeds", () => {
    expect(isValidHttpUrl("https://example.com/image.png")).toBe(true);
    expect(isValidHttpUrl("http://example.com/image.png")).toBe(true);
    expect(isValidHttpUrl("Please wait 5 seconds before running this command again")).toBe(false);
    expect(isValidHttpUrl("one.png")).toBe(false);

    expect(buildImageEmbed({ username: "Sky", url: "Please wait 5 seconds before running this command again" }))
      .not.toHaveProperty("image");
    expect(buildTextImageEmbed({ message: "image", guildRank: "Member", username: "Sky", url: "one.png" }))
      .not.toHaveProperty("image");
  });

  it("builds multi-image embeds in the legacy display order", () => {
    const embeds = buildMultiImageEmbeds({
      username: "Sky",
      urls: [
        "https://example.com/one.png",
        "not-a-url",
        "https://example.com/two.png",
        "https://example.com/three.png",
        "https://example.com/four.png",
      ],
    });

    expect(embeds).toHaveLength(4);
    expect(embeds[0]).toMatchObject({
      type: "rich",
      color: 0x2A2A2A,
      image: { url: "https://example.com/four.png" },
      author: { name: "Sky", icon_url: minecraftAvatar("Sky") },
    });
    expect(embeds[1]).toMatchObject({ image: { url: "https://example.com/three.png" } });
    expect(embeds[2]).toMatchObject({ image: { url: "https://example.com/two.png" } });
    expect(embeds[3]).toMatchObject({ image: { url: "https://example.com/one.png" } });
  });

  it("builds command and player toggle embeds", () => {
    expect(buildCommandEmbed({ username: "Player's pet", message: "done" })).toMatchObject({
      description: "done",
      footer: { text: "BOT" },
      author: {
        name: "Player's pet",
        icon_url: minecraftAvatar("Player"),
      },
    });

    expect(buildCommandEmbed({ message: "done" })).not.toHaveProperty("author");

    expect(buildPlayerToggleEmbed({ color: 123, message: "joined", username: "Player" })).toMatchObject({
      color: 123,
      author: {
        name: "joined",
        icon_url: minecraftAvatar("Player"),
      },
    });

    expect(buildPlayerToggleWebhookPayload({ color: 456, message: "left", username: "Player" })).toMatchObject({
      username: "Player",
      avatarURL: minecraftAvatar("Player"),
      embeds: [
        {
          color: 456,
          description: "left",
        },
      ],
    });
  });
});
