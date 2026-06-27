const { isAuthorized, redactUrlSecrets } = require("../src/express/auth.js");

describe("Express auth helpers", () => {
  it("accepts only the Authorization header value that matches the configured token", () => {
    expect(isAuthorized({ authorization: "test-token" }, "test-token")).toBe(true);
    expect(isAuthorized({ authorization: "wrong" }, "test-token")).toBe(false);
    expect(isAuthorized({}, "test-token")).toBe(false);
  });

  it("redacts token-like query params before logging URLs", () => {
    expect(redactUrlSecrets("/api/kick?key=secret-token&foo=bar")).toBe("/api/kick?key=[REDACTED]&foo=bar");
    expect(redactUrlSecrets("/api/kick?token=secret-token")).toBe("/api/kick?token=[REDACTED]");
    expect(redactUrlSecrets("/api/kick?authorization=secret-token")).toBe("/api/kick?authorization=[REDACTED]");
  });
});
