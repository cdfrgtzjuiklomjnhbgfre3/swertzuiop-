const { SlashCommandBuilder, EmbedBuilder } = require('discord.js');
const config = require('../config.json');

module.exports = {
    data: new SlashCommandBuilder()
        .setName('ban')
        .setDescription('Ban a user from the server')
        .addUserOption(option =>
            option.setName('user')
                .setDescription('The user to ban')
                .setRequired(true))
        .addStringOption(option =>
            option.setName('reason')
                .setDescription('Reason for the ban')
                .setRequired(false))
        .addIntegerOption(option =>
            option.setName('delete_messages')
                .setDescription('Number of days of messages to delete (0-7)')
                .setRequired(false)
                .setMinValue(0)
                .setMaxValue(7)),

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
        const deleteMessageDays = interaction.options.getInteger('delete_messages') || 0;

        try {
            const member = await interaction.guild.members.fetch(targetUser.id);

            // Check if the target user can be banned
            if (!member.bannable) {
                const errorEmbed = new EmbedBuilder()
                    .setColor(config.colors.error)
                    .setTitle('❌ Cannot Ban User')
                    .setDescription('I cannot ban this user. They may have higher permissions than me.')
                    .setThumbnail(config.serverLogo)
                    .setFooter({ text: 'Rap Fashion Moderation' })
                    .setTimestamp();

                return await interaction.reply({ embeds: [errorEmbed], ephemeral: true });
            }

            // Send DM to the user being banned
            try {
                const dmEmbed = new EmbedBuilder()
                    .setColor(config.colors.ban)
                    .setTitle('🔨 You have been banned')
                    .setDescription(`You have been banned from **${interaction.guild.name}**`)
                    .addFields(
                        { name: 'Reason', value: reason, inline: false },
                        { name: 'Banned by', value: interaction.user.tag, inline: true },
                        { name: 'Date', value: new Date().toLocaleString(), inline: true }
                    )
                    .setThumbnail(config.serverLogo)
                    .setFooter({ text: 'Rap Fashion Moderation' })
                    .setTimestamp();

                await targetUser.send({ embeds: [dmEmbed] });
            } catch (dmError) {
                console.log('Could not send DM to banned user:', dmError);
            }

            // Ban the user
            await member.ban({ 
                reason: reason,
                deleteMessageDays: deleteMessageDays
            });

            // Create success embed
            const successEmbed = new EmbedBuilder()
                .setColor(config.colors.ban)
                .setTitle('🔨 User Banned')
                .setDescription(`Successfully banned **${targetUser.tag}** from the server`)
                .addFields(
                    { name: 'User', value: `${targetUser.tag} (${targetUser.id})`, inline: true },
                    { name: 'Banned by', value: interaction.user.tag, inline: true },
                    { name: 'Messages deleted', value: `${deleteMessageDays} day(s)`, inline: true },
                    { name: 'Reason', value: reason, inline: false }
                )
                .setThumbnail(targetUser.displayAvatarURL())
                .setFooter({ text: 'Rap Fashion Moderation' })
                .setTimestamp();

            await interaction.reply({ embeds: [successEmbed] });

        } catch (error) {
            console.error('Error banning user:', error);
            
            const errorEmbed = new EmbedBuilder()
                .setColor(config.colors.error)
                .setTitle('❌ Error')
                .setDescription('An error occurred while trying to ban the user.')
                .setThumbnail(config.serverLogo)
                .setFooter({ text: 'Rap Fashion Moderation' })
                .setTimestamp();

            await interaction.reply({ embeds: [errorEmbed], ephemeral: true });
        }
    },
}; 