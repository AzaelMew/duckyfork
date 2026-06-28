describe("profile API config helper", () => {
  beforeEach(() => {
    jest.resetModules();
  });

  function loadWithProfileApi(profileApi) {
    jest.doMock("../config.json", () => ({
      minecraft: {
        API: {
          profileApi,
        },
      },
    }), { virtual: true });

    return require("../src/contracts/API/profileApi.js");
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
});
