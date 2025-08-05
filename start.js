const fs = require('fs');
const path = require('path');

console.log('🚀 Rap Fashion Discord Bot - Startup Check');
console.log('==========================================\n');

// Check if config.json exists
const configPath = path.join(__dirname, 'config.json');
if (!fs.existsSync(configPath)) {
    console.log('❌ Configuration file not found!');
    console.log('📝 Please copy config.example.json to config.json and fill in your details:');
    console.log('   cp config.example.json config.json');
    console.log('\n📋 Required configuration:');
    console.log('   - Bot Token (from Discord Developer Portal)');
    console.log('   - Client ID (from Discord Developer Portal)');
    console.log('   - Guild ID (your server ID)');
    console.log('   - Moderator Role ID');
    console.log('   - Ticket Category ID');
    console.log('   - Server Logo URL');
    console.log('\n🔗 Get your bot token: https://discord.com/developers/applications');
    process.exit(1);
}

// Check if config.json has been configured
try {
    const config = require('./config.json');
    
    if (config.token === 'YOUR_BOT_TOKEN_HERE') {
        console.log('❌ Bot token not configured!');
        console.log('📝 Please update config.json with your bot token');
        process.exit(1);
    }
    
    if (config.clientId === 'YOUR_CLIENT_ID_HERE') {
        console.log('❌ Client ID not configured!');
        console.log('📝 Please update config.json with your client ID');
        process.exit(1);
    }
    
    if (config.guildId === 'YOUR_GUILD_ID_HERE') {
        console.log('❌ Guild ID not configured!');
        console.log('📝 Please update config.json with your server ID');
        process.exit(1);
    }
    
    console.log('✅ Configuration file found and appears to be configured');
    
} catch (error) {
    console.log('❌ Error reading configuration file:', error.message);
    process.exit(1);
}

// Check if node_modules exists
const nodeModulesPath = path.join(__dirname, 'node_modules');
if (!fs.existsSync(nodeModulesPath)) {
    console.log('❌ Dependencies not installed!');
    console.log('📦 Please install dependencies:');
    console.log('   npm install');
    process.exit(1);
}

// Check if package.json exists
const packagePath = path.join(__dirname, 'package.json');
if (!fs.existsSync(packagePath)) {
    console.log('❌ package.json not found!');
    console.log('📝 Please ensure you have the complete project files');
    process.exit(1);
}

console.log('✅ Dependencies installed');

// Check if data directory exists, create if not
const dataPath = path.join(__dirname, 'data');
if (!fs.existsSync(dataPath)) {
    fs.mkdirSync(dataPath, { recursive: true });
    console.log('📁 Created data directory');
}

// Check if backups directory exists, create if not
const backupsPath = path.join(__dirname, 'backups');
if (!fs.existsSync(backupsPath)) {
    fs.mkdirSync(backupsPath, { recursive: true });
    console.log('📁 Created backups directory');
}

console.log('\n🎯 Next Steps:');
console.log('1. Deploy slash commands: node deploy-commands.js');
console.log('2. Start the bot: npm start');
console.log('\n📚 For more information, see README.md');

console.log('\n✅ Startup check completed successfully!');
console.log('🚀 Ready to start the bot...\n');

// Ask if user wants to deploy commands
const readline = require('readline');
const rl = readline.createInterface({
    input: process.stdin,
    output: process.stdout
});

rl.question('Would you like to deploy slash commands now? (y/n): ', (answer) => {
    if (answer.toLowerCase() === 'y' || answer.toLowerCase() === 'yes') {
        console.log('\n📡 Deploying slash commands...');
        try {
            require('./deploy-commands.js');
            console.log('✅ Commands deployed successfully!');
        } catch (error) {
            console.log('❌ Failed to deploy commands:', error.message);
        }
    }
    
    rl.question('\nWould you like to start the bot now? (y/n): ', (answer2) => {
        if (answer2.toLowerCase() === 'y' || answer2.toLowerCase() === 'yes') {
            console.log('\n🤖 Starting bot...');
            try {
                require('./index.js');
            } catch (error) {
                console.log('❌ Failed to start bot:', error.message);
            }
        } else {
            console.log('\n👋 Bot ready to start with: npm start');
        }
        rl.close();
    });
}); 