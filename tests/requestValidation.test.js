const {
  getRequiredFields,
  getRouteName,
  missing,
  validateRequestBody,
} = require("../src/express/requestValidation.js");

describe("Express request validation helpers", () => {
  it("normalizes mounted and unmounted API paths", () => {
    expect(getRouteName("/api/command")).toBe("command");
    expect(getRouteName("/command")).toBe("command");
    expect(getRouteName("command")).toBe("command");
  });

  it("maps route-specific required fields", () => {
    expect(getRequiredFields("setrank")).toEqual(["username", "rank"]);
    expect(getRequiredFields("mute")).toEqual(["username", "duration"]);
    expect(getRequiredFields("message")).toEqual([]);
    expect(getRequiredFields("kick")).toEqual(["username"]);
  });

  it("detects missing required body fields", () => {
    expect(missing(["username"], { username: "Azael" })).toBe(false);
    expect(missing(["username"], {})).toBe(true);
    expect(missing(["username"], undefined)).toBe(true);
  });

  it("rejects raw command routes unless explicitly enabled", () => {
    expect(validateRequestBody({
      path: "/api/command",
      body: { message: "/guild list" },
      allowRawCommands: false,
    })).toEqual({
      valid: false,
      status: 403,
      body: {
        success: false,
        reason: "Raw command execution is disabled",
      },
    });
  });

  it("validates route-specific payloads", () => {
    expect(validateRequestBody({
      path: "/api/mute",
      body: { username: "Azael", duration: "1h" },
      allowRawCommands: false,
    })).toEqual({ valid: true });

    expect(validateRequestBody({
      path: "/api/setrank",
      body: { username: "Azael" },
      allowRawCommands: false,
    })).toEqual({
      valid: false,
      status: 400,
      body: {
        success: false,
        reason: "Malformed Body",
      },
    });
  });
});
