const { Events, EmbedBuilder } = require('discord.js');
const config = require('../config.json');

// Function definitions
async function handleViewAllOrders(interaction) {
    if (!interaction.member.roles.cache.has(config.moderatorRoleId)) {
        return await interaction.reply({ 
            content: '❌ You do not have permission to view orders!', 
            flags: 64
        });
    }

    const Database = require('../utils/database.js');
    const orders = Database.getAllOrders();

    if (orders.length === 0) {
        return await interaction.reply({ 
            content: '❌ No orders found in database!', 
            flags: 64
        });
    }

    // Create detailed orders embed
    const ordersEmbed = new EmbedBuilder()
        .setColor(config.colors.info)
        .setTitle('📋 All Customer Orders')
        .setDescription(`**Complete list of all ${orders.length} customer orders:**`)
        .setThumbnail(config.serverLogo)
        .setFooter({ text: 'TrendForge - Customer Management' })
        .setTimestamp();

    // Add orders to embed (limit to 25 fields max)
    const maxOrders = Math.min(orders.length, 25);
    for (let i = 0; i < maxOrders; i++) {
        const order = orders[i];
        const orderDate = new Date(order.approvedAt).toLocaleString();
        
        ordersEmbed.addFields({
            name: `📦 Order #${i + 1} - ${order.userName}`,
            value: `**Item:** ${order.item}\n**Category:** ${order.category}\n**Approved by:** ${order.approvedBy}\n**Date:** ${orderDate}`,
            inline: true
        });
    }

    if (orders.length > 25) {
        ordersEmbed.addFields({
            name: '📄 Additional Orders',
            value: `*${orders.length - 25} more orders available. Use export function for complete list.*`,
            inline: false
        });
    }

    await interaction.reply({ embeds: [ordersEmbed], flags: 64 });
}

async function handleViewRecentOrders(interaction) {
    if (!interaction.member.roles.cache.has(config.moderatorRoleId)) {
        return await interaction.reply({ 
            content: '❌ You do not have permission to view orders!', 
            flags: 64
        });
    }

    const Database = require('../utils/database.js');
    const stats = Database.getOrderStats();
    const recentOrders = stats.recentOrders;

    if (recentOrders.length === 0) {
        return await interaction.reply({ 
            content: '❌ No recent orders found!', 
            flags: 64
        });
    }

    // Create recent orders embed
    const recentEmbed = new EmbedBuilder()
        .setColor(config.colors.success)
        .setTitle('🕒 Recent Customer Orders')
        .setDescription(`**Last ${recentOrders.length} customer orders:**`)
        .setThumbnail(config.serverLogo)
        .setFooter({ text: 'TrendForge - Customer Management' })
        .setTimestamp();

    // Add recent orders to embed
    recentOrders.forEach((order, index) => {
        const orderDate = new Date(order.approvedAt).toLocaleString();
        
        recentEmbed.addFields({
            name: `📦 Recent Order #${recentOrders.length - index}`,
            value: `**Customer:** ${order.userName}\n**Item:** ${order.item}\n**Category:** ${order.category}\n**Approved by:** ${order.approvedBy}\n**Date:** ${orderDate}`,
            inline: false
        });
    });

    await interaction.reply({ embeds: [recentEmbed], flags: 64 });
}

async function handleExportOrders(interaction) {
    if (!interaction.member.roles.cache.has(config.moderatorRoleId)) {
        return await interaction.reply({ 
            content: '❌ You do not have permission to export orders!', 
            flags: 64
        });
    }

    const Database = require('../utils/database.js');
    const orders = Database.getAllOrders();

    if (orders.length === 0) {
        return await interaction.reply({ 
            content: '❌ No orders to export!', 
            flags: 64
        });
    }

    // Create export data
    const exportData = {
        exportDate: new Date().toISOString(),
        totalOrders: orders.length,
        orders: orders.map(order => ({
            customer: order.userName,
            userId: order.userId,
            item: order.item,
            category: order.category,
            approvedBy: order.approvedBy,
            approvedAt: order.approvedAt
        }))
    };

    // Create export file
    const fs = require('fs');
    const path = require('path');
    const exportPath = path.join(__dirname, '../data', `orders-export-${Date.now()}.json`);
    
    fs.writeFileSync(exportPath, JSON.stringify(exportData, null, 2));

    const exportEmbed = new EmbedBuilder()
        .setColor(config.colors.success)
        .setTitle('💾 Orders Export Complete')
        .setDescription(`**Successfully exported ${orders.length} orders to database.**\n\nFile: \`orders-export-${Date.now()}.json\`\nLocation: \`data/\` folder`)
        .addFields(
            {
                name: '📊 Export Summary',
                value: `**Total Orders:** ${orders.length}\n**Export Date:** ${new Date().toLocaleString()}`,
                inline: false
            }
        )
        .setThumbnail(config.serverLogo)
        .setFooter({ text: 'TrendForge - Customer Management' })
        .setTimestamp();

    await interaction.reply({ embeds: [exportEmbed], flags: 64 });
}

async function handleClaimTicket(interaction) {
    if (!interaction.member.roles.cache.has(config.moderatorRoleId)) {
        return await interaction.reply({ 
            content: '❌ You do not have permission to claim tickets!', 
            flags: 64
        });
    }

    const embed = interaction.message.embeds[0];
    embed.fields = embed.fields || [];
    
    // Check if already claimed
    const claimedField = embed.fields.find(field => field.name === '📊 Status');
    if (claimedField && claimedField.value.includes('Claimed by')) {
        return await interaction.reply({ 
            content: '⚠️ This ticket has already been claimed!', 
            flags: 64
        });
    }

    // Update database
    const Database = require('../utils/database.js');
    Database.claimTicket(interaction.channel.id, interaction.user.tag);

    // Update embed
    embed.fields = embed.fields.filter(field => field.name !== '📊 Status');
    embed.fields.push({
        name: '📊 Status',
        value: `**🟡 In Progress**\n*Claimed by: ${interaction.user.tag}*`,
        inline: true
    });

    embed.color = parseInt(config.colors.success.replace('#', ''), 16);
    embed.description = embed.description.replace('⏳ *Please wait while we connect you with a specialist...*', '✅ **Connected!** Your specialist is ready to assist you.');

    await interaction.message.edit({ embeds: [embed] });
    await interaction.reply({ 
        content: `🎯 **Ticket claimed successfully!** You are now handling this customer.`, 
        flags: 64
    });
}

async function handleEndTicket(interaction) {
    if (!interaction.member.roles.cache.has(config.moderatorRoleId)) {
        return await interaction.reply({ 
            content: '❌ You do not have permission to close tickets!', 
            flags: 64
        });
    }

    const modal = {
        title: '🔒 Close Support Ticket',
        custom_id: 'end_ticket_modal',
        components: [{
            type: 1,
            components: [{
                type: 4,
                custom_id: 'reason',
                label: 'Reason for closing ticket',
                style: 2,
                min_length: 1,
                max_length: 1000,
                placeholder: 'Enter detailed reason for closing this support ticket...',
                required: true
            }]
        }]
    };

    await interaction.showModal(modal);
}

async function handleEndTicketModal(interaction) {
    const reason = interaction.fields.getTextInputValue('reason');
    
    // Update database
    const Database = require('../utils/database.js');
    Database.closeTicket(interaction.channel.id, interaction.user.tag, reason);
    
    const embed = interaction.message.embeds[0];
    embed.fields = embed.fields || [];
    
    embed.fields = embed.fields.filter(field => field.name !== '📊 Status' && field.name !== '🔒 Closed');
    embed.fields.push({
        name: '📊 Status',
        value: '**🔒 Closed**',
        inline: true
    });
    embed.fields.push({
        name: '👤 Closed by',
        value: `**${interaction.user.tag}**`,
        inline: true
    });
    embed.fields.push({
        name: '📋 Close Reason',
        value: reason,
        inline: false
    });

    embed.color = parseInt(config.colors.error.replace('#', ''), 16);
    embed.description = embed.description.replace('✅ **Connected!** Your specialist is ready to assist you.', '🔒 **Ticket Closed** - This support session has ended.');

    await interaction.message.edit({ embeds: [embed] });
    
    // Lock the channel
    const channel = interaction.channel;
    
    // Remove write permissions for everyone except moderators and bot
    await channel.permissionOverwrites.edit(interaction.guild.roles.everyone, {
        SendMessages: false
    });

    await interaction.reply({ 
        content: `🔒 **Ticket closed successfully!** Reason: ${reason}`, 
        flags: 64
    });
}

async function handleAcceptCustomer(interaction) {
    if (!interaction.member.roles.cache.has(config.moderatorRoleId)) {
        return await interaction.reply({ 
            content: '❌ You do not have permission to approve transactions!', 
            flags: 64
        });
    }

    const modal = {
        title: '💎 Approve Transaction',
        custom_id: 'accept_customer_modal',
        components: [{
            type: 1,
            components: [{
                type: 4,
                custom_id: 'item',
                label: 'Item being shipped',
                style: 2,
                min_length: 1,
                max_length: 1000,
                placeholder: 'Enter the item/product being shipped to the customer...',
                required: true
            }]
        }]
    };

    await interaction.showModal(modal);
}

async function handleAcceptCustomerModal(interaction) {
    const item = interaction.fields.getTextInputValue('item');
    
    // Get ticket information from database
    const Database = require('../utils/database.js');
    const ticket = Database.getTicket(interaction.channel.id);
    
    if (!ticket) {
        return await interaction.reply({ 
            content: '❌ Ticket information not found in database!', 
            flags: 64 
        });
    }

    // Find the ticket creator
    const user = interaction.guild.members.cache.get(ticket.creatorId);

    if (user) {
        try {
            const dmEmbed = {
                color: parseInt(config.colors.success.replace('#', ''), 16),
                title: '💎 Order Approved! 🎉',
                description: `**Congratulations! Your TrendForge order has been approved!**\n\nYour order is now being processed and will be shipped with priority handling. Thank you for choosing TrendForge!`,
                fields: [
                    {
                        name: '📦 Order Status',
                        value: '**✅ Approved & Processing**',
                        inline: true
                    },
                    {
                        name: '🚚 Shipping',
                        value: '**Priority Handling**',
                        inline: true
                    },
                    {
                        name: '📦 Item',
                        value: `**${item}**`,
                        inline: false
                    }
                ],
                thumbnail: { url: config.serverLogo },
                footer: { text: 'TrendForge - Premium Fashion Experience' },
                timestamp: new Date().toISOString()
            };

            await user.send({ embeds: [dmEmbed] });
        } catch (error) {
            console.error('Could not send DM to user:', error);
        }
    }

    // Store order in database
    Database.createOrder({
        userId: ticket.creatorId,
        userName: ticket.creatorName,
        item: item,
        category: ticket.category,
        approvedBy: interaction.user.tag,
        approvedAt: new Date().toISOString()
    });

    const embed = interaction.message.embeds[0];
    embed.fields = embed.fields || [];
    
    embed.fields = embed.fields.filter(field => field.name !== '🔄 Current Status');
    embed.fields.push({
        name: '🔄 Current Status',
        value: '**✅ Transaction Approved**\n*Customer notified successfully*',
        inline: false
    });
    embed.fields.push({
        name: '📦 Item Shipped',
        value: `**${item}**`,
        inline: false
    });

    embed.color = parseInt(config.colors.success.replace('#', ''), 16);
    embed.description = embed.description.replace('💎 *Premium service guaranteed*', '💎 **Transaction Completed Successfully!**');

    await interaction.message.edit({ embeds: [embed] });
    
    // Auto-close the ticket after approval
    setTimeout(async () => {
        try {
            await interaction.channel.send('🔒 **Ticket will be closed in 10 seconds due to completed transaction.**');
            
            setTimeout(async () => {
                try {
                    await interaction.channel.delete();
                } catch (error) {
                    console.error('Error deleting channel:', error);
                }
            }, 10000);
        } catch (error) {
            console.error('Error sending auto-close message:', error);
        }
    }, 3000);
    
    try {
        await interaction.reply({ 
            content: '💎 **Transaction approved successfully!** Customer has been notified. Ticket will auto-close in 10 seconds.', 
            flags: 64
        });
    } catch (error) {
        console.error('Error replying to interaction:', error);
    }
}

async function handleDeclineCustomer(interaction) {
    if (!interaction.member.roles.cache.has(config.moderatorRoleId)) {
        return await interaction.reply({ 
            content: '❌ You do not have permission to decline transactions!', 
            flags: 64 
        });
    }

    const modal = {
        title: '🚫 Decline Transaction',
        custom_id: 'decline_customer_modal',
        components: [{
            type: 1,
            components: [{
                type: 4,
                custom_id: 'reason',
                label: 'Reason for declining transaction',
                style: 2,
                min_length: 1,
                max_length: 1000,
                placeholder: 'Enter detailed reason for declining this transaction...',
                required: true
            }]
        }]
    };

    await interaction.showModal(modal);
}

async function handleDeclineCustomerModal(interaction) {
    const reason = interaction.fields.getTextInputValue('reason');
    
    // Get ticket information from database
    const Database = require('../utils/database.js');
    const ticket = Database.getTicket(interaction.channel.id);
    
    if (!ticket) {
        return await interaction.reply({ 
            content: '❌ Ticket information not found in database!', 
            flags: 64 
        });
    }

    // Find the ticket creator
    const user = interaction.guild.members.cache.get(ticket.creatorId);

    if (user) {
        try {
            const dmEmbed = {
                color: parseInt(config.colors.error.replace('#', ''), 16),
                title: '🚫 Transaction Declined',
                description: `**Your TrendForge transaction has been declined.**\n\nWe regret to inform you that your purchase could not be processed at this time.\n\n**Reason:** ${reason}\n\nPlease contact our support team if you have any questions.`,
                fields: [
                    {
                        name: '📋 Next Steps',
                        value: 'Review the reason provided and ensure all requirements are met for future transactions.',
                        inline: false
                    }
                ],
                thumbnail: { url: config.serverLogo },
                footer: { text: 'TrendForge - Premium Fashion Experience' },
                timestamp: new Date().toISOString()
            };

            await user.send({ embeds: [dmEmbed] });
        } catch (error) {
            console.error('Could not send DM to user:', error);
        }
    }

    const embed = interaction.message.embeds[0];
    embed.fields = embed.fields || [];
    
    embed.fields = embed.fields.filter(field => field.name !== '🔄 Current Status');
    embed.fields.push({
        name: '🔄 Current Status',
        value: '**❌ Transaction Declined**\n*Customer notified of decision*',
        inline: false
    });
    embed.fields.push({
        name: '📋 Decline Reason',
        value: reason,
        inline: false
    });

    embed.color = parseInt(config.colors.error.replace('#', ''), 16);
    embed.description = embed.description.replace('💎 *Premium service guaranteed*', '❌ **Transaction Declined**');

    await interaction.message.edit({ embeds: [embed] });
    
    // Auto-close the ticket after decline
    setTimeout(async () => {
        try {
            await interaction.channel.send('🔒 **Ticket will be closed in 10 seconds due to declined transaction.**');
            
            setTimeout(async () => {
                try {
                    await interaction.channel.delete();
                } catch (error) {
                    console.error('Error deleting channel:', error);
                }
            }, 10000);
        } catch (error) {
            console.error('Error sending auto-close message:', error);
        }
    }, 3000);
    
    try {
        await interaction.reply({ 
            content: '🚫 **Transaction declined successfully!** Customer has been notified. Ticket will auto-close in 10 seconds.', 
            flags: 64
        });
    } catch (error) {
        console.error('Error replying to interaction:', error);
    }
}

async function handleTimeoutCustomer(interaction) {
    if (!interaction.member.roles.cache.has(config.moderatorRoleId)) {
        return await interaction.reply({ 
            content: '❌ You do not have permission to pause transactions!', 
            flags: 64 
        });
    }

    const modal = {
        title: '⏸️ Pause Transaction Process',
        custom_id: 'timeout_customer_modal',
        components: [{
            type: 1,
            components: [{
                type: 4,
                custom_id: 'reason',
                label: 'Reason for pausing transaction',
                style: 2,
                min_length: 1,
                max_length: 1000,
                placeholder: 'Enter detailed reason for pausing this transaction process...',
                required: true
            }]
        }]
    };

    await interaction.showModal(modal);
}

async function handleTimeoutCustomerModal(interaction) {
    const reason = interaction.fields.getTextInputValue('reason');
    
    // Get ticket information from database
    const Database = require('../utils/database.js');
    const ticket = Database.getTicket(interaction.channel.id);
    
    if (!ticket) {
        return await interaction.reply({ 
            content: '❌ Ticket information not found in database!', 
            flags: 64 
        });
    }

    // Find the ticket creator
    const user = interaction.guild.members.cache.get(ticket.creatorId);

    if (user) {
        try {
            const dmEmbed = {
                color: parseInt(config.colors.warning.replace('#', ''), 16),
                title: '⏸️ Transaction Process Paused',
                description: `**Your TrendForge transaction process has been temporarily paused.**\n\nWe have paused the processing of your transaction for the following reason:\n\n**Reason:** ${reason}\n\nYou may create a new ticket when you're ready to continue, or contact our support team for assistance.`,
                fields: [
                    {
                        name: '🔄 Next Steps',
                        value: 'Create a new support ticket when you\'re ready to resume your transaction.',
                        inline: false
                    }
                ],
                thumbnail: { url: config.serverLogo },
                footer: { text: 'TrendForge - Premium Fashion Experience' },
                timestamp: new Date().toISOString()
            };

            await user.send({ embeds: [dmEmbed] });
        } catch (error) {
            console.error('Could not send DM to user:', error);
        }
    }

    const embed = interaction.message.embeds[0];
    embed.fields = embed.fields || [];
    
    embed.fields = embed.fields.filter(field => field.name !== '🔄 Current Status');
    embed.fields.push({
        name: '🔄 Current Status',
        value: '**⏸️ Transaction Process Paused**\n*Customer notified of pause*',
        inline: false
    });
    embed.fields.push({
        name: '📋 Pause Reason',
        value: reason,
        inline: false
    });

    embed.color = parseInt(config.colors.warning.replace('#', ''), 16);
    embed.description = embed.description.replace('💎 *Premium service guaranteed*', '⏸️ **Transaction Process Paused**');

    await interaction.message.edit({ embeds: [embed] });
    
    // Auto-close the ticket after timeout
    setTimeout(async () => {
        try {
            await interaction.channel.send('🔒 **Ticket will be closed in 10 seconds due to paused transaction.**');
            
            setTimeout(async () => {
                try {
                    await interaction.channel.delete();
                } catch (error) {
                    console.error('Error deleting channel:', error);
                }
            }, 10000);
        } catch (error) {
            console.error('Error sending auto-close message:', error);
        }
    }, 3000);
    
    try {
        await interaction.reply({ 
            content: '⏸️ **Transaction process paused successfully!** Customer has been notified. Ticket will auto-close in 10 seconds.', 
            flags: 64
        });
    } catch (error) {
        console.error('Error replying to interaction:', error);
    }
}

async function handleCategorySelect(interaction) {
    const category = interaction.values[0];
    const username = interaction.user.username;
    const userId = interaction.user.id;
    
    try {
        const guild = interaction.guild;
        const categoryChannel = guild.channels.cache.get(config.ticketCategoryId);
        
        if (!categoryChannel) {
            return await interaction.reply({ 
                content: 'Ticket category not found! Please contact an administrator.', 
                flags: 64 
            });
        }

        const channelName = `ticket-${username}-${category}`;
        
        const ticketChannel = await guild.channels.create({
            name: channelName,
            type: 0, // Text channel
            parent: categoryChannel,
            permissionOverwrites: [
                {
                    id: guild.roles.everyone,
                    deny: ['ViewChannel', 'SendMessages']
                },
                {
                    id: interaction.user.id,
                    allow: ['ViewChannel', 'SendMessages']
                },
                {
                    id: config.moderatorRoleId,
                    allow: ['ViewChannel', 'SendMessages']
                },
                {
                    id: interaction.client.user.id,
                    allow: ['ViewChannel', 'SendMessages', 'ManageChannels']
                }
            ]
        });

        // Store customer information in database
        const Database = require('../utils/database.js');
        const ticketData = {
            channelId: ticketChannel.id,
            creatorId: userId,
            creatorName: interaction.user.tag,
            category: category
        };
        
        Database.createTicket(ticketData);

        const ticketEmbed = {
            color: parseInt(config.colors.info.replace('#', ''), 16),
            title: '🔥 TrendForge Support Ticket',
            description: `**Welcome to TrendForge, ${interaction.user}!** 🎉\n\nYour shopping experience is about to begin. Our expert team will assist you with your **${category.charAt(0).toUpperCase() + category.slice(1)}** selection.\n\n⏳ *Please wait while we connect you with a specialist...*`,
            fields: [
                {
                    name: '🛍️ Category',
                    value: `**${category.charAt(0).toUpperCase() + category.slice(1)}**`,
                    inline: true
                },
                {
                    name: '📊 Status',
                    value: '**🟢 Active**',
                    inline: true
                },
                {
                    name: '👤 Customer',
                    value: `**${interaction.user.tag}**`,
                    inline: true
                }
            ],
            thumbnail: { url: config.serverLogo },
            footer: { text: 'TrendForge - Premium Fashion Experience' },
            timestamp: new Date().toISOString()
        };

        const row = {
            type: 1,
            components: [
                {
                    type: 2,
                    custom_id: 'claim_ticket',
                    label: '🎯 Claim Ticket',
                    style: 1,
                    emoji: '⚡'
                },
                {
                    type: 2,
                    custom_id: 'end_ticket',
                    label: '🔒 Close Ticket',
                    style: 4,
                    emoji: '🛑'
                }
            ]
        };

        await ticketChannel.send({ embeds: [ticketEmbed], components: [row] });
        
        await interaction.reply({ 
            content: `Ticket created! Please check ${ticketChannel}`, 
            flags: 64 
        });
        
    } catch (error) {
        console.error('Error creating ticket:', error);
        await interaction.reply({ 
            content: 'There was an error creating your ticket. Please try again.', 
            flags: 64 
        });
    }
}

// Module exports
module.exports = {
    name: Events.InteractionCreate,
    async execute(interaction) {
        if (interaction.isChatInputCommand()) {
            const command = interaction.client.commands.get(interaction.commandName);

            if (!command) {
                console.error(`No command matching ${interaction.commandName} was found.`);
                return;
            }

            try {
                await command.execute(interaction);
            } catch (error) {
                console.error(error);
                if (interaction.replied || interaction.deferred) {
                    await interaction.followUp({ 
                        content: 'There was an error while executing this command!', 
                        flags: 64
                    });
                } else {
                    await interaction.reply({ 
                        content: 'There was an error while executing this command!', 
                        flags: 64
                    });
                }
            }
        } else if (interaction.isButton()) {
            const { customId } = interaction;
            
            if (customId === 'claim_ticket') {
                await handleClaimTicket(interaction);
            } else if (customId === 'end_ticket') {
                await handleEndTicket(interaction);
            } else if (customId === 'accept_customer') {
                await handleAcceptCustomer(interaction);
            } else if (customId === 'decline_customer') {
                await handleDeclineCustomer(interaction);
            } else if (customId === 'timeout_customer') {
                await handleTimeoutCustomer(interaction);
            } else if (customId === 'view_all_orders') {
                await handleViewAllOrders(interaction);
            } else if (customId === 'view_recent_orders') {
                await handleViewRecentOrders(interaction);
            } else if (customId === 'export_orders') {
                await handleExportOrders(interaction);
            }
        } else if (interaction.isStringSelectMenu()) {
            if (interaction.customId === 'category_select') {
                await handleCategorySelect(interaction);
            }
        } else if (interaction.isModalSubmit()) {
            if (interaction.customId === 'end_ticket_modal') {
                await handleEndTicketModal(interaction);
            } else if (interaction.customId === 'accept_customer_modal') {
                await handleAcceptCustomerModal(interaction);
            } else if (interaction.customId === 'decline_customer_modal') {
                await handleDeclineCustomerModal(interaction);
            } else if (interaction.customId === 'timeout_customer_modal') {
                await handleTimeoutCustomerModal(interaction);
            }
        }
    },
}; 
