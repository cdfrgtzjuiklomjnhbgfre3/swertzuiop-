const { SlashCommandBuilder, EmbedBuilder } = require('discord.js');
const config = require('../config.json');

module.exports = {
    data: new SlashCommandBuilder()
        .setName('timeout')
        .setDescription('Timeout a user for a specified duration')
        .addUserOption(option =>
            option.setName('user')
                .setDescription('The user to timeout')
                .setRequired(true))
        .addIntegerOption(option =>
            option.setName('minutes')
                .setDescription('Duration in minutes (max 40320 = 28 days)')
                .setRequired(true)
                .setMinValue(1)
                .setMaxValue(40320))
        .addStringOption(option =>
            option.setName('reason')
                .setDescription('Reason for the timeout')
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
        const minutes = interaction.options.getInteger('minutes');
        const reason = interaction.options.getString('reason') || 'No reason provided';

        try {
            const member = await interaction.guild.members.fetch(targetUser.id);

            // Check if the target user can be timed out
            if (!member.moderatable) {
                const errorEmbed = new EmbedBuilder()
                    .setColor(config.colors.error)
                    .setTitle('❌ Cannot Timeout User')
                    .setDescription('I cannot timeout this user. They may have higher permissions than me.')
                    .setThumbnail(config.serverLogo)
                    .setFooter({ text: 'Rap Fashion Moderation' })
                    .setTimestamp();

                return await interaction.reply({ embeds: [errorEmbed], ephemeral: true });
            }

            // Calculate timeout duration
            const duration = minutes * 60 * 1000; // Convert to milliseconds

            // Timeout the user
            await member.timeout(duration, reason);

            // Send DM to the user being timed out
            try {
                const dmEmbed = new EmbedBuilder()
                    .setColor(config.colors.timeout)
                    .setTitle('⏰ You have been timed out')
                    .setDescription(`You have been timed out in **${interaction.guild.name}**`)
                    .addFields(
                        { name: 'Duration', value: `${minutes} minute(s)`, inline: true },
                        { name: 'Reason', value: reason, inline: false },
                        { name: 'Timed out by', value: interaction.user.tag, inline: true },
                        { name: 'Date', value: new Date().toLocaleString(), inline: true }
                    )
                    .setThumbnail(config.serverLogo)
                    .setFooter({ text: 'Rap Fashion Moderation' })
                    .setTimestamp();

                await targetUser.send({ embeds: [dmEmbed] });
            } catch (dmError) {
                console.log('Could not send DM to timed out user:', dmError);
            }

            // Create success embed
            const successEmbed = new EmbedBuilder()
                .setColor(config.colors.timeout)
                .setTitle('⏰ User Timed Out')
                .setDescription(`Successfully timed out **${targetUser.tag}**`)
                .addFields(
                    { name: 'User', value: `${targetUser.tag} (${targetUser.id})`, inline: true },
                    { name: 'Duration', value: `${minutes} minute(s)`, inline: true },
                    { name: 'Timed out by', value: interaction.user.tag, inline: true },
                    { name: 'Reason', value: reason, inline: false }
                )
                .setThumbnail(targetUser.displayAvatarURL())
                .setFooter({ text: 'Rap Fashion Moderation' })
                .setTimestamp();

            await interaction.reply({ embeds: [successEmbed] });

        } catch (error) {
            console.error('Error timing out user:', error);
            
            const errorEmbed = new EmbedBuilder()
                .setColor(config.colors.error)
                .setTitle('❌ Error')
                .setDescription('An error occurred while trying to timeout the user.')
                .setThumbnail(config.serverLogo)
                .setFooter({ text: 'Rap Fashion Moderation' })
                .setTimestamp();

            await interaction.reply({ embeds: [errorEmbed], ephemeral: true });
        }
    },
}; 