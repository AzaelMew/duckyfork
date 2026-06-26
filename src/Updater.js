const config = require("../config.json");
const cron = require("node-cron");

function updateCode() {
  if (config.other.autoUpdater === false) {
    return;
  }

}

cron.schedule(`0 */${config.other.autoUpdaterInterval} * * *`, () => updateCode());
updateCode();
