const { SlashCommandBuilder, EmbedBuilder, ActionRowBuilder, ButtonBuilder, ButtonStyle } = require('discord.js');
const config = require('../config.json');

module.exports = {
    data: new SlashCommandBuilder()
        .setName('buy')
        .setDescription('Start the purchase process for a customer'),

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

            return await interaction.reply({ embeds: [errorEmbed], flags: 64 });
        }

        // Check if this is a ticket channel
        if (!interaction.channel.name.startsWith('ticket-')) {
            const errorEmbed = new EmbedBuilder()
                .setColor(config.colors.error)
                .setTitle('❌ Wrong Channel')
                .setDescription('This command can only be used in ticket channels.')
                .setThumbnail(config.serverLogo)
                .setFooter({ text: 'Rap Fashion Moderation' })
                .setTimestamp();

            return await interaction.reply({ embeds: [errorEmbed], flags: 64 });
        }

        const purchaseEmbed = new EmbedBuilder()
            .setColor(config.colors.info)
            .setTitle('🔥 TrendForge Purchase Process')
            .setDescription('**🚀 Premium Purchase Experience Initiated!**\n\nWelcome to TrendForge!')
            .addFields(
                { 
                    name: '🔐 Step 1: Security Verification', 
                    value: 'Customer provides their **Paysafe Card code** for secure payment processing.', 
                    inline: false 
                },
                { 
                    name: '⚡ Step 2: Code Verification', 
                    value: 'We will review if it\'s a real code!', 
                    inline: false 
                },
                { 
                    name: '🎯 Step 3: Transaction Decision', 
                    value: 'Someone reviews and **approves/declines** the transaction using secure controls.', 
                    inline: false 
                },
                { 
                    name: '🔄 Current Status', 
                    value: '**⏳ Awaiting Paysafe Code**\n*Please provide your payment information to continue*', 
                    inline: false 
                }
            )
            .setThumbnail(config.serverLogo)
            .setFooter({ text: 'TrendForge - Premium Fashion Experience' })
            .setTimestamp();

        const buttons = new ActionRowBuilder()
            .addComponents(
                new ButtonBuilder()
                    .setCustomId('accept_customer')
                    .setLabel('✅ Approve Transaction')
                    .setStyle(ButtonStyle.Success)
                    .setEmoji('💎'),
                new ButtonBuilder()
                    .setCustomId('decline_customer')
                    .setLabel('❌ Decline Transaction')
                    .setStyle(ButtonStyle.Danger)
                    .setEmoji('🚫'),
                new ButtonBuilder()
                    .setCustomId('timeout_customer')
                    .setLabel('⏰ Pause Process')
                    .setStyle(ButtonStyle.Secondary)
                    .setEmoji('⏸️')
            );

        await interaction.reply({ 
            embeds: [purchaseEmbed], 
            components: [buttons] 
        });
    },
}; 
