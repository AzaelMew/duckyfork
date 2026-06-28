describe("profile API config helper", () => {
  beforeEach(() => {
    jest.resetModules();
  });

  function loadWithConfig(config) {
    jest.doMock("../config.json", () => config, { virtual: true });

    return require("../src/contracts/API/profileApi.js");
  }

  function loadWithProfileApi(profileApi) {
    return loadWithConfig({
      minecraft: {
        API: {
          profileApi,
        },
      },
    });
  }

  it("builds profile API URLs without hardcoded hosts or keys", () => {
    const { buildProfileApiUrl, isProfileApiConfigured } = loadWithProfileApi({
      baseUrl: "https://profiles.example/api",
      key: "test-key",
    });

    expect(isProfileApiConfigured()).toBe(true);
    expect(buildProfileApiUrl("v1/profiles/player-uuid")).toBe(
      "https://profiles.example/api/v1/profiles/player-uuid?key=test-key"
    );
  });

  it("throws when the private profile API is not configured", () => {
    const { buildProfileApiUrl, isProfileApiConfigured } = loadWithProfileApi({
      baseUrl: "",
      key: "",
    });

    expect(isProfileApiConfigured()).toBe(false);
    expect(() => buildProfileApiUrl("v1/profiles/player-uuid")).toThrow(
      "Profile API is not configured"
    );
  });

  it("treats old configs without profileApi as unconfigured instead of crashing", () => {
    const { buildProfileApiUrl, isProfileApiConfigured } = loadWithConfig({
      minecraft: {
        API: {},
      },
    });

    expect(isProfileApiConfigured()).toBe(false);
    expect(() => buildProfileApiUrl("v1/profiles/player-uuid")).toThrow(
      "Profile API is not configured"
    );
  });
});
