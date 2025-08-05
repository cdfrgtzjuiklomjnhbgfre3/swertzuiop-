const { SlashCommandBuilder, EmbedBuilder } = require('discord.js');
const config = require('../config.json');

module.exports = {
    data: new SlashCommandBuilder()
        .setName('kick')
        .setDescription('Kick a user from the server')
        .addUserOption(option =>
            option.setName('user')
                .setDescription('The user to kick')
                .setRequired(true))
        .addStringOption(option =>
            option.setName('reason')
                .setDescription('Reason for the kick')
                .setRequired(false)),

    async execute(interaction) {
        // Check if user has moderator role
        if (!interaction.member.roles.cache.has(config.moderatorRoleId)) {
            const errorEmbed = new EmbedBuilder()
                .setColor(config.colors.error)
                .setTitle('❌ Permission Denied')
                .setDescription('You do not have permission to use this command.')
                .setThumbnail(config.serverLogo)
                .setFooter({ text: 'Rap Fashion Moderation' })
                .setTimestamp();

            return await interaction.reply({ embeds: [errorEmbed], ephemeral: true });
        }

        const targetUser = interaction.options.getUser('user');
        const reason = interaction.options.getString('reason') || 'No reason provided';

        try {
            const member = await interaction.guild.members.fetch(targetUser.id);

            // Check if the target user can be kicked
            if (!member.kickable) {
                const errorEmbed = new EmbedBuilder()
                    .setColor(config.colors.error)
                    .setTitle('❌ Cannot Kick User')
                    .setDescription('I cannot kick this user. They may have higher permissions than me.')
                    .setThumbnail(config.serverLogo)
                    .setFooter({ text: 'Rap Fashion Moderation' })
                    .setTimestamp();

                return await interaction.reply({ embeds: [errorEmbed], ephemeral: true });
            }

            // Send DM to the user being kicked
            try {
                const dmEmbed = new EmbedBuilder()
                    .setColor(config.colors.kick)
                    .setTitle('🚫 You have been kicked')
                    .setDescription(`You have been kicked from **${interaction.guild.name}**`)
                    .addFields(
                        { name: 'Reason', value: reason, inline: false },
                        { name: 'Kicked by', value: interaction.user.tag, inline: true },
                        { name: 'Date', value: new Date().toLocaleString(), inline: true }
                    )
                    .setThumbnail(config.serverLogo)
                    .setFooter({ text: 'Rap Fashion Moderation' })
                    .setTimestamp();

                await targetUser.send({ embeds: [dmEmbed] });
            } catch (dmError) {
                console.log('Could not send DM to kicked user:', dmError);
            }

            // Kick the user
            await member.kick(reason);

            // Create success embed
            const successEmbed = new EmbedBuilder()
                .setColor(config.colors.kick)
                .setTitle('👢 User Kicked')
                .setDescription(`Successfully kicked **${targetUser.tag}** from the server`)
                .addFields(
                    { name: 'User', value: `${targetUser.tag} (${targetUser.id})`, inline: true },
                    { name: 'Kicked by', value: interaction.user.tag, inline: true },
                    { name: 'Reason', value: reason, inline: false }
                )
                .setThumbnail(targetUser.displayAvatarURL())
                .setFooter({ text: 'Rap Fashion Moderation' })
                .setTimestamp();

            await interaction.reply({ embeds: [successEmbed] });

        } catch (error) {
            console.error('Error kicking user:', error);
            
            const errorEmbed = new EmbedBuilder()
                .setColor(config.colors.error)
                .setTitle('❌ Error')
                .setDescription('An error occurred while trying to kick the user.')
                .setThumbnail(config.serverLogo)
                .setFooter({ text: 'Rap Fashion Moderation' })
                .setTimestamp();

            await interaction.reply({ embeds: [errorEmbed], ephemeral: true });
        }
    },
}; 