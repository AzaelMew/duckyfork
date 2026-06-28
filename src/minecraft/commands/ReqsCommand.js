const minecraftCommand = require("../../contracts/minecraftCommand.js");
const { formatRankRequirements } = require("../../contracts/rankRequirements.js");

class ReqsCommand extends minecraftCommand {
  constructor(minecraft) {
    super(minecraft);

    this.name = "reqs";
    this.aliases = [];
    this.description = "Reqs";
  }

  onCommand() {
    this.send(`/gc Rank Requirements; ${formatRankRequirements()}`);
  }
}

module.exports = ReqsCommand;
