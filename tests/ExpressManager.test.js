const ExpressManager = require("../src/express/ExpressManager.js");
const config = require("../config.json");

function makeResponse() {
  return {
    status: jest.fn().mockReturnThis(),
    json: jest.fn().mockReturnThis(),
  };
}

describe("ExpressManager authentication", () => {
  beforeEach(() => {
    config.web.token = "test-token";
    config.web.allowRawCommands = false;
  });

  it("accepts the configured token from the Authorization header", () => {
    const manager = new ExpressManager({});
    const request = { headers: { authorization: "test-token" }, query: {}, ip: "127.0.0.1", originalUrl: "/api/kick" };
    const response = makeResponse();
    const next = jest.fn();

    manager.authenticate(request, response, next);

    expect(next).toHaveBeenCalledTimes(1);
    expect(response.status).not.toHaveBeenCalled();
  });

  it("rejects token values passed through the query string", () => {
    const manager = new ExpressManager({});
    const request = { headers: {}, query: { key: "test-token" }, ip: "127.0.0.1", originalUrl: "/api/kick?key=test-token" };
    const response = makeResponse();
    const next = jest.fn();

    manager.authenticate(request, response, next);

    expect(next).not.toHaveBeenCalled();
    expect(response.status).toHaveBeenCalledWith(401);
    expect(response.json).toHaveBeenCalledWith({
      success: false,
      reason: "Invalid or Missing Authentication",
    });
  });
});

describe("ExpressManager raw command guard", () => {
  beforeEach(() => {
    config.web.allowRawCommands = false;
  });

  it("rejects raw command execution when config.web.allowRawCommands is false", () => {
    const manager = new ExpressManager({});
    const request = { path: "/api/command", body: { message: "/guild disband" } };
    const response = makeResponse();
    const next = jest.fn();

    manager.validateBody(request, response, next);

    expect(next).not.toHaveBeenCalled();
    expect(response.status).toHaveBeenCalledWith(403);
    expect(response.json).toHaveBeenCalledWith({
      success: false,
      reason: "Raw command execution is disabled",
    });
  });

  it("allows raw command execution only when explicitly enabled", () => {
    config.web.allowRawCommands = true;
    const manager = new ExpressManager({});
    const request = { path: "/api/command", body: { message: "/guild list" } };
    const response = makeResponse();
    const next = jest.fn();

    manager.validateBody(request, response, next);

    expect(next).toHaveBeenCalledTimes(1);
    expect(response.status).not.toHaveBeenCalled();
  });
});
