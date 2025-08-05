const { EmbedBuilder } = require('discord.js');
const config = require('../config.json');

module.exports = {
    name: 'help',
    description: 'Show all available commands',
    usage: '!help',
    async execute(message, args) {
        // Check if command is used correctly
        if (!message.content.startsWith('!help')) {
            return;
        }

        const helpEmbed = new EmbedBuilder()
            .setColor(config.colors.info)
            .setTitle('🔥 TrendForge Bot Commands')
            .setDescription('**Here are all available commands:**')
            .addFields(
                {
                    name: '🛍️ Shop Commands',
                    value: '`!dashboard` - Open the shop dashboard\n`!help` - Show this help message',
                    inline: false
                },
                {
                    name: '📊 Management Commands',
                    value: '`!customer` - View customer orders (Moderators only)\n`/customer` - Slash command version',
                    inline: false
                },
                {
                    name: '🎫 Ticket Commands',
                    value: '`/buy` - Start purchase process in tickets\n`/kick` - Kick a user\n`/timeout` - Timeout a user\n`/ban` - Ban a user',
                    inline: false
                },
                {
                    name: 'ℹ️ Information',
                    value: '**Prefix Commands:** Use `!` before commands\n**Slash Commands:** Use `/` before commands\n**Permissions:** Some commands require moderator role',
                    inline: false
                }
            )
            .setThumbnail(config.serverLogo)
            .setFooter({ text: 'TrendForge - Bot Help' })
            .setTimestamp();

        await message.reply({ embeds: [helpEmbed] });
    },
}; 