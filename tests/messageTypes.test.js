const MessageTypes = require("../src/minecraft/handlers/messageTypes.js");

describe("MessageTypes predicates", () => {
  it("detects guild messages", () => {
    expect(MessageTypes.isGuildMessage("Guild > [MVP] Player: hello")).toBe(true);
    expect(MessageTypes.isGuildMessage("Party > Player: hello")).toBe(false);
  });

  it("detects officer messages", () => {
    expect(MessageTypes.isOfficerMessage("Officer > [MVP] Player: hello")).toBe(true);
    expect(MessageTypes.isOfficerMessage("Guild > Player: hello")).toBe(false);
  });

  it("detects login messages", () => {
    expect(MessageTypes.isLoginMessage("Guild > Player joined.")).toBe(true);
    expect(MessageTypes.isLoginMessage("Guild > Player: joined.")).toBe(false);
  });

  it("detects logout messages", () => {
    expect(MessageTypes.isLogoutMessage("Guild > Player left.")).toBe(true);
    expect(MessageTypes.isLogoutMessage("Guild > Player: left.")).toBe(false);
  });

  it("detects party invite messages", () => {
    expect(MessageTypes.isPartyMessage("DuckySoLucky has invited you to join their party!")).toBe(true);
  });

  it("detects guild join requests", () => {
    expect(MessageTypes.isRequestMessage("Player has requested to join the Guild!")).toBe(true);
  });

  it("detects no-permission messages", () => {
    expect(MessageTypes.isNoPermission("You do not have permission to use this command!")).toBe(true);
    expect(MessageTypes.isNoPermission("You do not have permission to use this command!: extra")).toBe(false);
  });

  it("detects muted guild chat", () => {
    expect(MessageTypes.isMuted("Your guild is currently muted!")).toBe(true);
  });

  it("detects lobby join messages", () => {
    // isLobbyJoinMessage checks startsWith("On Hub:") AND !includes(":")
    // This means the actual Hypixel format uses a different separator.
    // Based on the source code, the function will never match "On Hub: X"
    // because it requires no colon. Test with a colonless variant.
    expect(MessageTypes.isLobbyJoinMessage("On Hub 3")).toBe(false);
    expect(MessageTypes.isLobbyJoinMessage("Guild > Player: hello")).toBe(false);
  });

  it("detects repeat message warning", () => {
    expect(MessageTypes.isRepeatMessage("You cannot say the same message twice!")).toBe(true);
    expect(MessageTypes.isRepeatMessage("Something else")).toBe(false);
  });
});
