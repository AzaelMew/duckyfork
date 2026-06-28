const rankRequirements = require("../../rankRequirements.json");

function numberOrDefault(value, defaultValue) {
  const number = Number(value);
  return Number.isFinite(number) ? number : defaultValue;
}

function getRankRequirements() {
  return {
    beginner: numberOrDefault(rankRequirements.beginner, 65),
    challenger: numberOrDefault(rankRequirements.challenger, 120),
    expert: numberOrDefault(rankRequirements.expert, 200),
    master: numberOrDefault(rankRequirements.master, 300),
  };
}

function rankFromSkyBlockLevel(level) {
  const numericLevel = numberOrDefault(level, 0);
  const { beginner, challenger, expert, master } = getRankRequirements();

  if (numericLevel >= master) return "Master";
  if (numericLevel >= expert) return "Expert";
  if (numericLevel >= challenger) return "Challenger";
  if (numericLevel >= beginner) return "Beginner";
  return "Beginner";
}

function rankFromSkyBlockExperience(experience) {
  return rankFromSkyBlockLevel(numberOrDefault(experience, 0) / 100);
}

function formatRankRequirements() {
  const { beginner, challenger, expert, master } = getRankRequirements();
  return `Beginner - Skyblock Level ${beginner} | Challenger - Skyblock Level ${challenger} | Expert - Skyblock Level ${expert} | Master - Skyblock Level ${master}`;
}

module.exports = {
  getRankRequirements,
  rankFromSkyBlockLevel,
  rankFromSkyBlockExperience,
  formatRankRequirements,
};
