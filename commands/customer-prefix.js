const { EmbedBuilder, ActionRowBuilder, ButtonBuilder, ButtonStyle } = require('discord.js');
const config = require('../config.json');

module.exports = {
    name: 'customer',
    description: 'View customer orders and statistics',
    usage: '!customer',
    async execute(message, args) {
        // Check if command is used correctly
        if (!message.content.startsWith('!customer')) {
            return;
        }

        // Check if user has moderator role
        if (!message.member.roles.cache.has(config.moderatorRoleId)) {
            const errorEmbed = new EmbedBuilder()
                .setColor(config.colors.error)
                .setTitle('❌ Permission Denied')
                .setDescription('You do not have permission to use this command.')
                .setThumbnail(config.serverLogo)
                .setFooter({ text: 'TrendForge Moderation' })
                .setTimestamp();

            return await message.reply({ embeds: [errorEmbed] });
        }

        const Database = require('../utils/database.js');
        const orders = Database.getAllOrders();
        const stats = Database.getOrderStats();

        if (orders.length === 0) {
            const noOrdersEmbed = new EmbedBuilder()
                .setColor(config.colors.warning)
                .setTitle('📊 Customer Orders Dashboard')
                .setDescription('**No orders found in the database.**\n\nNo customers have completed purchases yet.')
                .setThumbnail(config.serverLogo)
                .setFooter({ text: 'TrendForge - Customer Management' })
                .setTimestamp();

            return await message.reply({ embeds: [noOrdersEmbed] });
        }

        // Create main dashboard embed
        const dashboardEmbed = new EmbedBuilder()
            .setColor(config.colors.info)
            .setTitle('📊 Customer Orders Dashboard')
            .setDescription('**Complete overview of all customer orders and transactions.**')
            .addFields(
                {
                    name: '📈 Total Orders',
                    value: `**${stats.totalOrders}** completed transactions`,
                    inline: true
                },
                {
                    name: '📅 Recent Activity',
                    value: `**${stats.recentOrders.length}** orders in last 10 transactions`,
                    inline: true
                },
                {
                    name: '🛍️ Categories',
                    value: Object.entries(stats.ordersByCategory)
                        .map(([category, count]) => `**${category.charAt(0).toUpperCase() + category.slice(1)}**: ${count}`)
                        .join('\n') || 'No category data',
                    inline: false
                }
            )
            .setThumbnail(config.serverLogo)
            .setFooter({ text: 'TrendForge - Customer Management' })
            .setTimestamp();

        // Create buttons for different views
        const buttons = new ActionRowBuilder()
            .addComponents(
                new ButtonBuilder()
                    .setCustomId('view_all_orders')
                    .setLabel('📋 All Orders')
                    .setStyle(ButtonStyle.Primary)
                    .setEmoji('📊'),
                new ButtonBuilder()
                    .setCustomId('view_recent_orders')
                    .setLabel('🕒 Recent Orders')
                    .setStyle(ButtonStyle.Secondary)
                    .setEmoji('⏰'),
                new ButtonBuilder()
                    .setCustomId('export_orders')
                    .setLabel('📄 Export Data')
                    .setStyle(ButtonStyle.Success)
                    .setEmoji('💾')
            );

        await message.reply({ 
            embeds: [dashboardEmbed], 
            components: [buttons]
        });
    },
}; 