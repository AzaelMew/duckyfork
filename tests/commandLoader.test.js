const fs = require("fs");

const {
  instantiateCommands,
  loadCommandClasses,
} = require("../src/contracts/commandLoader.js");

describe("command loader", () => {
  beforeEach(() => {
    jest.spyOn(fs, "readdirSync").mockReturnValue([
      "RealCommand.js",
      "helper.js",
      "README.md",
    ]);
  });

  afterEach(() => {
    jest.restoreAllMocks();
  });

  it("loads only modules that export command classes", () => {
    class RealCommand {}
    const requireCommand = jest.fn((file) => {
      if (file === "RealCommand.js") return RealCommand;
      return { helper: true };
    });

    expect(loadCommandClasses("commands", requireCommand)).toEqual([
      { file: "RealCommand.js", CommandClass: RealCommand },
    ]);
  });

  it("instantiates command classes with provided args", () => {
    class RealCommand {
      constructor(app) {
        this.app = app;
      }
    }

    const commands = instantiateCommands("commands", () => RealCommand, "app-ref");

    expect(commands).toHaveLength(2);
    expect(commands[0]).toBeInstanceOf(RealCommand);
    expect(commands[0].app).toBe("app-ref");
  });
});
