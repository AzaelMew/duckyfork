const fs = require("fs");
function loadCommandClasses(commandDir, requireCommand) {
  return fs
    .readdirSync(commandDir)
    .filter((file) => file.endsWith(".js"))
    .map((file) => ({ file, CommandClass: requireCommand(file) }))
    .filter(({ CommandClass }) => typeof CommandClass === "function");
}

function instantiateCommands(commandDir, requireCommand, ...args) {
  return loadCommandClasses(commandDir, requireCommand)
    .map(({ CommandClass }) => new CommandClass(...args));
}

module.exports = {
  instantiateCommands,
  loadCommandClasses,
};
