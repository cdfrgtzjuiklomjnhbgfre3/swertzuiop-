const Database = require('./database.js');
const fs = require('fs');
const path = require('path');

class Maintenance {
    static async runBackup() {
        try {
            const backupPath = Database.backup();
            console.log(`✅ Backup created successfully: ${backupPath}`);
            return backupPath;
        } catch (error) {
            console.error('❌ Backup failed:', error);
            throw error;
        }
    }

    static async cleanupOldData() {
        try {
            const oldTickets = Database.cleanupOldTickets(30); // 30 days
            const oldLogs = Database.cleanupOldLogs(90); // 90 days
            
            console.log(`✅ Cleanup completed:`);
            console.log(`   - Removed ${oldTickets} old tickets`);
            console.log(`   - Removed ${oldLogs} old logs`);
            
            return { oldTickets, oldLogs };
        } catch (error) {
            console.error('❌ Cleanup failed:', error);
            throw error;
        }
    }

    static async getStats() {
        try {
            const stats = Database.getStats();
            console.log('📊 Database Statistics:');
            console.log(`   - Total Tickets: ${stats.totalTickets}`);
            console.log(`   - Open Tickets: ${stats.openTickets}`);
            console.log(`   - Claimed Tickets: ${stats.claimedTickets}`);
            console.log(`   - Closed Tickets: ${stats.closedTickets}`);
            console.log(`   - Total Kicks: ${stats.totalKicks}`);
            console.log(`   - Total Bans: ${stats.totalBans}`);
            console.log(`   - Total Timeouts: ${stats.totalTimeouts}`);
            console.log(`   - Last Backup: ${stats.lastBackup || 'Never'}`);
            
            return stats;
        } catch (error) {
            console.error('❌ Failed to get stats:', error);
            throw error;
        }
    }

    static async listBackups() {
        try {
            const backupDir = path.join(__dirname, '../backups');
            if (!fs.existsSync(backupDir)) {
                console.log('📁 No backups directory found');
                return [];
            }

            const files = fs.readdirSync(backupDir)
                .filter(file => file.endsWith('.json'))
                .map(file => {
                    const filePath = path.join(backupDir, file);
                    const stats = fs.statSync(filePath);
                    return {
                        name: file,
                        path: filePath,
                        size: stats.size,
                        created: stats.birthtime
                    };
                })
                .sort((a, b) => b.created - a.created);

            console.log('📁 Available Backups:');
            files.forEach((file, index) => {
                const sizeKB = (file.size / 1024).toFixed(2);
                console.log(`   ${index + 1}. ${file.name} (${sizeKB} KB) - ${file.created.toLocaleString()}`);
            });

            return files;
        } catch (error) {
            console.error('❌ Failed to list backups:', error);
            throw error;
        }
    }

    static async restoreBackup(backupName) {
        try {
            const backupPath = path.join(__dirname, '../backups', backupName);
            
            if (!fs.existsSync(backupPath)) {
                throw new Error(`Backup file not found: ${backupName}`);
            }

            const backupData = JSON.parse(fs.readFileSync(backupPath, 'utf8'));
            const dbPath = path.join(__dirname, '../data/db.json');
            
            // Create backup of current database
            if (fs.existsSync(dbPath)) {
                const currentBackup = path.join(__dirname, '../backups', `pre-restore-${Date.now()}.json`);
                fs.copyFileSync(dbPath, currentBackup);
                console.log(`📋 Current database backed up to: ${currentBackup}`);
            }

            // Restore the backup
            fs.writeFileSync(dbPath, JSON.stringify(backupData, null, 2));
            console.log(`✅ Database restored from: ${backupName}`);
            
            return true;
        } catch (error) {
            console.error('❌ Restore failed:', error);
            throw error;
        }
    }

    static async exportData(format = 'json') {
        try {
            const data = Database.getStats();
            const tickets = Database.getAllTickets();
            const logs = Database.getModerationLogs(1000); // Get all logs

            const exportData = {
                stats: data,
                tickets: tickets,
                logs: logs,
                exportedAt: new Date().toISOString()
            };

            const exportPath = path.join(__dirname, '../exports', `export-${Date.now()}.${format}`);
            
            // Create exports directory if it doesn't exist
            const exportDir = path.dirname(exportPath);
            if (!fs.existsSync(exportDir)) {
                fs.mkdirSync(exportDir, { recursive: true });
            }

            if (format === 'json') {
                fs.writeFileSync(exportPath, JSON.stringify(exportData, null, 2));
            } else if (format === 'csv') {
                // Simple CSV export for tickets
                const csvContent = this.convertToCSV(tickets);
                fs.writeFileSync(exportPath, csvContent);
            }

            console.log(`✅ Data exported to: ${exportPath}`);
            return exportPath;
        } catch (error) {
            console.error('❌ Export failed:', error);
            throw error;
        }
    }

    static convertToCSV(data) {
        if (!data || data.length === 0) return '';
        
        const headers = Object.keys(data[0]);
        const csvRows = [headers.join(',')];
        
        for (const row of data) {
            const values = headers.map(header => {
                const value = row[header];
                return typeof value === 'string' ? `"${value.replace(/"/g, '""')}"` : value;
            });
            csvRows.push(values.join(','));
        }
        
        return csvRows.join('\n');
    }
}

// CLI interface
if (require.main === module) {
    const command = process.argv[2];
    const arg = process.argv[3];

    async function main() {
        try {
            switch (command) {
                case 'backup':
                    await Maintenance.runBackup();
                    break;
                case 'cleanup':
                    await Maintenance.cleanupOldData();
                    break;
                case 'stats':
                    await Maintenance.getStats();
                    break;
                case 'list-backups':
                    await Maintenance.listBackups();
                    break;
                case 'restore':
                    if (!arg) {
                        console.error('❌ Please specify backup file name');
                        process.exit(1);
                    }
                    await Maintenance.restoreBackup(arg);
                    break;
                case 'export':
                    await Maintenance.exportData(arg || 'json');
                    break;
                default:
                    console.log('🔧 Maintenance Commands:');
                    console.log('   node utils/maintenance.js backup          - Create backup');
                    console.log('   node utils/maintenance.js cleanup         - Clean old data');
                    console.log('   node utils/maintenance.js stats           - Show statistics');
                    console.log('   node utils/maintenance.js list-backups    - List backups');
                    console.log('   node utils/maintenance.js restore <file>  - Restore backup');
                    console.log('   node utils/maintenance.js export [format] - Export data (json/csv)');
                    break;
            }
        } catch (error) {
            console.error('❌ Command failed:', error.message);
            process.exit(1);
        }
    }

    main();
}

module.exports = Maintenance; 