const HypixelDiscordChatBridgeError = require("../../contracts/errorHandler.js");
const hypixelRebornAPI = require("../../contracts/API/HypixelRebornAPI.js");
const { replaceVariables } = require("../../contracts/helperFunctions.js");
const { SuccessEmbed } = require("../../contracts/embedHandler.js");
const { EmbedBuilder } = require("discord.js");
const config = require("../../../config.json");
const { readFileSync } = require("fs");

module.exports = {
  name: "update",
  verificationCommand: true,
  description: "Update your current roles",

  execute: async (interaction, user) => {
    try {
      const linkedData = readFileSync("data/linked.json");
      if (!linkedData) {
        throw new HypixelDiscordChatBridgeError(
          "The linked data file does not exist. Please contact an administrator.",
        );
      }

      const linked = JSON.parse(linkedData);
      if (!linked) {
        throw new HypixelDiscordChatBridgeError("The linked data file is malformed. Please contact an administrator.");
      }

      if (user !== undefined) {
        interaction.user = user;
        interaction.member = await guild.members.fetch(interaction.user.id);
      }

      if (!interaction.member) {
        interaction.member = await guild.members.fetch(interaction.user.id);
      }

      const uuid = linked[interaction.user.id];
      if (uuid === undefined) {
        const roles = [
          config.verification.verifiedRole,
          config.verification.guildMemberRole,
          ...config.verification.ranks.map((r) => r.role),
        ];

        for (const role of roles) {
          if (role === config.verification.verifiedRole && config.verification.removeVerificationRole === false) {
            continue;
          }

          if (interaction.member.roles.cache.has(role)) {
            await interaction.member.roles.remove(role, "Updated Roles");
          }
        }

        interaction.member.setNickname(null, "Updated Roles");

        throw new HypixelDiscordChatBridgeError("You are not linked to a Minecraft account.");
      }

      if (!interaction.member.roles.cache.has(config.verification.verifiedRole)) {
        await interaction.member.roles.add(config.verification.verifiedRole, "Updated Roles");
      }

      const [hypixelGuild, player] = await Promise.all([
        hypixelRebornAPI.getGuild("player", bot.username),
        hypixelRebornAPI.getPlayer(uuid),
      ]);
      const bedwars = player.stats.BedWars;
      const skywars = player.stats.SkyWars;
      const duels = player.stats.Duels;

      if (hypixelGuild === undefined) {
        throw new HypixelDiscordChatBridgeError("Guild not found.");
      }

      const guildMember = hypixelGuild.members.find((m) => m.uuid === uuid);
      if (guildMember) {
        await interaction.member.roles.add(config.verification.guildMemberRole, "Updated Roles");

        if (config.verification.ranks.length > 0 && guildMember.rank) {
          const rank = config.verification.ranks.find((r) => r.name.toLowerCase() == guildMember.rank.toLowerCase());
          if (rank) {
            for (const role of config.verification.ranks) {
              if (interaction.member.roles.cache.has(role.role)) {
                await interaction.member.roles.remove(role.role, "Updated Roles");
              }
            }

            await interaction.member.roles.add(rank.role, "Updated Roles");
          }
        }
      } else {
        if (interaction.member.roles.cache.has(config.verification.guildMemberRole)) {
          await interaction.member.roles.remove(config.verification.guildMemberRole, "Updated Roles");
        }

        if (config.verification.ranks.length > 0) {
          for (const role of config.verification.ranks) {
            if (interaction.member.roles.cache.has(role.role)) {
              await interaction.member.roles.remove(role.role, "Updated Roles");
            }
          }
        }
      }

      interaction.member.setNickname(
        replaceVariables(config.verification.name, {
          bedwarsStar: bedwars.level,
          bedwarsTokens: bedwars.tokens,
          bedwarsKills: bedwars.kills.total.kills,
          bedwarsDeaths: bedwars.kills.total.deaths,
          bedwarsKDRatio: bedwars.kills.total.ratio,
          bedwarsFinalKills: bedwars.finals.total.kills,
          bedwarsFinalDeathss: bedwars.finals.total.deaths,
          bedwarsFinalKDRatio: bedwars.finals.total.ratio,
          bedwarsWins: bedwars.wins,
          bedwarsLosses: bedwars.losses,
          bedwarsWLRatio: bedwars.winLossRatio,
          bedwarsBedsBroken: bedwars.beds.broken,
          bedwarsBedsLost: bedwars.beds.lost,
          bedwarsBedsBLRatio: bedwars.beds.ratio,
          bedwarsPlayedGames: bedwars.gamesPlayed,

          skywarsStar: skywars.level,
          skywarsCoins: skywars.coins,
          skywarsTokens: skywars.tokens,
          skywarsSouls: skywars.souls,
          skywarsOpals: skywars.opals,
          skywarsKills: skywars.kills.total.kills,
          skywarsDeaths: skywars.deaths.total.deaths,
          skywarsKDRatio: skywars.kills.total.ratio,
          skywarsWins: skywars.wins,
          skywarsLosses: skywars.losses,
          skywarsWLRatio: skywars.WLRatio,
          skywarsPlayedGames: skywars.gamesPlayed,

          duelsTitle: duels?.title || 0,
          duelsKills: duels?.kills || 0,
          duelsDeaths: duels?.deaths || 0,
          duelsKDRatio: duels?.KDR || 0,
          duelsWins: duels?.wins || 0,
          duelsLosses: duels?.losses || 0,
          duelsWLRatio: duels?.WLR || 0,
          duelsPlayedGames: duels?.playedGames || 0,

          level: player.level.level,
          rank: player.rank,
          karma: player.karma,
          achievementPoints: player.achievements.points,
          username: player.nickname,

          guildRank: hypixelGuild.members.find((m) => m.uuid === uuid)?.rank ?? "Unknown",
          guildName: hypixelGuild.name,
        }),
        "Updated Roles",
      );

      const updateRole = new SuccessEmbed(
        `<@${interaction.user.id}>'s roles have been successfully synced with \`${player.nickname ?? "Unknown"}\`!`,
        { text: `by @.kathund | /help [command] for more information`, iconURL: "https://i.imgur.com/uUuZx2E.png" },
      );

      await interaction.followUp({ embeds: [updateRole], ephemeral: true });
    } catch (error) {
      const errorEmbed = new EmbedBuilder()
        .setColor(15548997)
        .setAuthor({ name: "An Error has occurred" })
        .setDescription(`\`\`\`${error}\`\`\``)


      await interaction.editReply({ embeds: [errorEmbed], ephemeral: true });
    }
  },
};
