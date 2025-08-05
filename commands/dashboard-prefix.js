const { EmbedBuilder, ActionRowBuilder, StringSelectMenuBuilder } = require('discord.js');
const config = require('../config.json');

module.exports = {
    name: 'dashboard',
    description: 'Open the TrendForge shop dashboard',
    usage: '!dashboard',
    async execute(message, args) {
        // Check if command is used correctly
        if (!message.content.startsWith('!dashboard')) {
            return;
        }

        const dashboardEmbed = new EmbedBuilder()
            .setColor(config.colors.info)
            .setTitle('🔥 TrendForge Purchase Dashboard')
            .setDescription('**Welcome to TrendForge!** Ready to shop? Select your category below!**')
            .addFields(
                { 
                    name: '📜 Terms of Service', 
                    value: 'By making a purchase, you acknowledge and accept our comprehensive terms of service and all applicable policies. All transactions are final and binding.', 
                    inline: false 
                },
                { 
                    name: '⚠️ Important Disclaimer', 
                    value: 'We are not responsible for any issues after purchase. Returns are not accepted under any circumstances.', 
                    inline: false 
                },
                { 
                    name: '💎 Payment Method', 
                    value: 'We accept **Paypal | Bitcoin | LiteCoin** for secure transactions.', 
                    inline: false 
                },
                { 
                    name: '🎯 Support System', 
                    value: 'Select your desired category below to create a ticket. Our staff team will guide you through your shopping experience.', 
                    inline: false 
                }
            )
            .setThumbnail(config.serverLogo)
            .setFooter({ text: 'TrendForge - Premium Fashion Experience' })
            .setTimestamp();

        const selectMenu = new StringSelectMenuBuilder()
            .setCustomId('category_select')
            .setPlaceholder('Select a category to create a ticket')
            .addOptions([
                {
                    label: 'Accessories',
                    description: 'Belts, bags, jewelry, and other accessories',
                    value: 'accessory',
                    emoji: '💍'
                },
                {
                    label: 'Shoes',
                    description: 'Sneakers, boots, and footwear',
                    value: 'shoes',
                    emoji: '👟'
                },
                {
                    label: 'Clothes',
                    description: 'Shirts, pants, jackets, and clothing items',
                    value: 'clothes',
                    emoji: '👕'
                },
                {
                    label: 'Other',
                    description: 'Other items not listed above',
                    value: 'other',
                    emoji: '📦'
                }
            ]);

        const row = new ActionRowBuilder().addComponents(selectMenu);

        await message.channel.send({ 
            embeds: [dashboardEmbed], 
            components: [row]
        });
    },
}; 