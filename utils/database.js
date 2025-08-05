const low = require('lowdb');
const FileSync = require('lowdb/adapters/FileSync');
const path = require('path');

const adapter = new FileSync(path.join(__dirname, '../data/db.json'));
const db = low(adapter);

// Set default data structure
db.defaults({
    tickets: [],
    moderationLogs: [],
    orders: [],
    settings: {
        lastBackup: null,
        totalTickets: 0,
        totalOrders: 0
    }
}).write();

class Database {
    // Ticket methods
    static createTicket(ticketData) {
        const ticket = {
            id: ticketData.channelId,
            channelId: ticketData.channelId,
            creatorId: ticketData.creatorId,
            creatorName: ticketData.creatorName,
            category: ticketData.category,
            status: 'open',
            claimedBy: null,
            claimedAt: null,
            createdAt: new Date().toISOString(),
            closedAt: null,
            closedBy: null,
            closeReason: null
        };

        db.get('tickets').push(ticket).write();
        db.update('settings.totalTickets', n => n + 1).write();
        
        return ticket;
    }

    static getTicket(channelId) {
        return db.get('tickets').find({ channelId }).value();
    }

    static updateTicket(channelId, updates) {
        db.get('tickets').find({ channelId }).assign(updates).write();
    }

    static closeTicket(channelId, closedBy, reason) {
        const updates = {
            status: 'closed',
            closedAt: new Date().toISOString(),
            closedBy: closedBy,
            closeReason: reason
        };
        
        this.updateTicket(channelId, updates);
    }

    static claimTicket(channelId, claimedBy) {
        const updates = {
            status: 'claimed',
            claimedBy: claimedBy,
            claimedAt: new Date().toISOString()
        };
        
        this.updateTicket(channelId, updates);
    }

    static getAllTickets() {
        return db.get('tickets').value();
    }

    static getOpenTickets() {
        return db.get('tickets').filter({ status: 'open' }).value();
    }

    static getClaimedTickets() {
        return db.get('tickets').filter({ status: 'claimed' }).value();
    }

    // Moderation log methods
    static logModerationAction(actionData) {
        const log = {
            id: Date.now().toString(),
            action: actionData.action, // 'kick', 'ban', 'timeout'
            targetUserId: actionData.targetUserId,
            targetUserName: actionData.targetUserName,
            moderatorId: actionData.moderatorId,
            moderatorName: actionData.moderatorName,
            reason: actionData.reason,
            duration: actionData.duration, // for timeouts
            timestamp: new Date().toISOString(),
            guildId: actionData.guildId
        };

        db.get('moderationLogs').push(log).write();
        return log;
    }

    static getModerationLogs(limit = 50) {
        return db.get('moderationLogs').takeRight(limit).value();
    }

    static getModerationLogsByUser(userId) {
        return db.get('moderationLogs').filter({ targetUserId: userId }).value();
    }

    static getModerationLogsByModerator(moderatorId) {
        return db.get('moderationLogs').filter({ moderatorId: moderatorId }).value();
    }

    // Statistics methods
    static getStats() {
        const tickets = db.get('tickets').value();
        const moderationLogs = db.get('moderationLogs').value();
        
        return {
            totalTickets: tickets.length,
            openTickets: tickets.filter(t => t.status === 'open').length,
            claimedTickets: tickets.filter(t => t.status === 'claimed').length,
            closedTickets: tickets.filter(t => t.status === 'closed').length,
            totalKicks: moderationLogs.filter(l => l.action === 'kick').length,
            totalBans: moderationLogs.filter(l => l.action === 'ban').length,
            totalTimeouts: moderationLogs.filter(l => l.action === 'timeout').length,
            lastBackup: db.get('settings.lastBackup').value()
        };
    }

    // Backup methods
    static backup() {
        const data = db.getState();
        const backupPath = path.join(__dirname, '../backups', `backup-${Date.now()}.json`);
        
        // Create backups directory if it doesn't exist
        const fs = require('fs');
        const backupDir = path.dirname(backupPath);
        if (!fs.existsSync(backupDir)) {
            fs.mkdirSync(backupDir, { recursive: true });
        }
        
        fs.writeFileSync(backupPath, JSON.stringify(data, null, 2));
        
        db.update('settings.lastBackup', () => new Date().toISOString()).write();
        
        return backupPath;
    }

    // Cleanup methods
    static cleanupOldTickets(daysOld = 30) {
        const cutoffDate = new Date();
        cutoffDate.setDate(cutoffDate.getDate() - daysOld);
        
        const oldTickets = db.get('tickets')
            .filter(ticket => {
                const ticketDate = new Date(ticket.createdAt);
                return ticketDate < cutoffDate && ticket.status === 'closed';
            })
            .value();
        
        // Remove old tickets
        db.get('tickets').remove(ticket => {
            const ticketDate = new Date(ticket.createdAt);
            return ticketDate < cutoffDate && ticket.status === 'closed';
        }).write();
        
        return oldTickets.length;
    }

    static cleanupOldLogs(daysOld = 90) {
        const cutoffDate = new Date();
        cutoffDate.setDate(cutoffDate.getDate() - daysOld);
        
        const oldLogs = db.get('moderationLogs')
            .filter(log => {
                const logDate = new Date(log.timestamp);
                return logDate < cutoffDate;
            })
            .value();
        
        // Remove old logs
        db.get('moderationLogs').remove(log => {
            const logDate = new Date(log.timestamp);
            return logDate < cutoffDate;
        }).write();
        
        return oldLogs.length;
    }

    // Order methods
    static createOrder(orderData) {
        const order = {
            id: Date.now().toString(),
            userId: orderData.userId,
            userName: orderData.userName,
            item: orderData.item,
            category: orderData.category,
            approvedBy: orderData.approvedBy,
            approvedAt: orderData.approvedAt,
            status: 'completed'
        };
        db.get('orders').push(order).write();
        db.update('settings.totalOrders', n => n + 1).write();
        return order;
    }

    static getAllOrders() {
        return db.get('orders').value();
    }

    static getOrdersByUser(userId) {
        return db.get('orders').filter({ userId: userId }).value();
    }

    static getOrdersByDate(startDate, endDate) {
        return db.get('orders')
            .filter(order => {
                const orderDate = new Date(order.approvedAt);
                return orderDate >= startDate && orderDate <= endDate;
            })
            .value();
    }

    static getOrderStats() {
        const orders = db.get('orders').value();
        return {
            totalOrders: orders.length,
            ordersByCategory: orders.reduce((acc, order) => {
                acc[order.category] = (acc[order.category] || 0) + 1;
                return acc;
            }, {}),
            recentOrders: orders.slice(-10) // Last 10 orders
        };
    }
}

module.exports = Database; 