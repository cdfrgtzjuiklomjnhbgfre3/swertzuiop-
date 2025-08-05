# 🚀 TrendForge Discord Bot - Startup Guide

## Quick Start Instructions

### 1. Prerequisites
- **Node.js 16.9.0 or higher** (Download from [nodejs.org](https://nodejs.org/))
- **Discord Bot Token** (Get from Discord Developer Portal)
- **Discord Application** with proper permissions

### 2. Installation Steps

#### Step 1: Download and Setup
```bash
# Download the bot files to your computer
# Extract to a folder (e.g., C:\Users\YourName\Desktop\TrendForge-Bot)
```

#### Step 2: Install Dependencies
```bash
# Open Command Prompt or PowerShell in the bot folder
cd C:\Users\YourName\Desktop\TrendForge-Bot

# Install required packages
npm install
```

#### Step 3: Configure the Bot
1. **Edit `config.json`** with your bot details:
   ```json
   {
     "token": "YOUR_BOT_TOKEN_HERE",
     "clientId": "YOUR_CLIENT_ID_HERE", 
     "guildId": "YOUR_GUILD_ID_HERE",
     "moderatorRoleId": "1401212903960477857",
     "ticketCategoryId": "1401229212643491941",
     "serverLogo": "https://example.com/server-logo.png",
     "colors": {
       "success": "#00FF00",
       "error": "#FF0000",
       "warning": "#FFA500",
       "info": "#0099FF",
       "ban": "#FF0000",
       "timeout": "#FFA500",
       "kick": "#FFFF00"
     }
   }
   ```

#### Step 4: Discord Developer Portal Setup
1. Go to [Discord Developer Portal](https://discord.com/developers/applications)
2. Create a new application or select existing one
3. Go to "Bot" section
4. **Copy the Bot Token** and paste it in `config.json`
5. **Copy the Application ID** and paste it as `clientId` in `config.json`
6. Enable these **Privileged Gateway Intents**:
   - ✅ Presence Intent
   - ✅ Server Members Intent
   - ✅ Message Content Intent
7. Go to "OAuth2" → "URL Generator"
8. Select scopes: `bot`, `applications.commands`
9. Select bot permissions:
   - ✅ Send Messages
   - ✅ Use Slash Commands
   - ✅ Manage Channels
   - ✅ Manage Messages
   - ✅ Kick Members
   - ✅ Ban Members
   - ✅ Moderate Members
   - ✅ Read Message History
   - ✅ Embed Links
   - ✅ Attach Files
   - ✅ Read Message History
   - ✅ Add Reactions
10. **Copy the generated URL** and open it in browser
11. Add the bot to your server
12. **Copy your Server ID** and paste it as `guildId` in `config.json`

#### Step 5: Deploy Slash Commands
```bash
# Deploy the slash commands to Discord
node deploy-commands.js
```

#### Step 6: Start the Bot
```bash
# Start the bot
npm start
```

### 3. Verification

✅ **Bot Status**: Should show "Streaming TrendForge"  
✅ **Commands Available**: `/dashboard`, `/buy`, `/kick`, `/timeout`, `/ban`  
✅ **Database**: `data/db.json` should be created automatically  
✅ **Logs**: Console should show "Bot is ready!"  

### 4. Testing the Bot

1. **Test Dashboard**: Use `/dashboard` in any channel
2. **Test Ticket Creation**: Select a category from the dropdown
3. **Test Moderation**: Use `/kick`, `/timeout`, `/ban` (requires moderator role)
4. **Test Purchase Process**: Use `/buy` in a ticket channel

### 5. Troubleshooting

#### Common Issues:

**❌ "Cannot find module 'discord.js'"**
```bash
npm install discord.js
```

**❌ "Invalid token"**
- Check your bot token in `config.json`
- Ensure the token is copied correctly from Discord Developer Portal

**❌ "Missing permissions"**
- Ensure the bot has the required permissions in your server
- Check that the role IDs in `config.json` are correct

**❌ "Commands not working"**
```bash
node deploy-commands.js
```

**❌ "Database errors"**
- Ensure the `data/` folder exists
- Check file permissions

### 6. Maintenance

#### Database Backup
```bash
node utils/maintenance.js backup
```

#### View Statistics
```bash
node utils/maintenance.js stats
```

#### Clean Old Data
```bash
node utils/maintenance.js cleanup
```

### 7. Bot Features

🎯 **Dashboard System**: Professional shop interface with category selection  
🎫 **Ticket System**: Automated support tickets with moderator claiming  
💎 **Purchase Process**: Secure transaction handling with approval/decline  
🛡️ **Moderation Tools**: Kick, timeout, ban with DM notifications  
📊 **Database Storage**: Persistent customer and transaction data  
🔄 **Persistence**: All processes survive bot restarts  

### 8. Support

If you encounter issues:
1. Check the console for error messages
2. Verify all configuration values in `config.json`
3. Ensure all dependencies are installed
4. Check Discord Developer Portal settings
5. Verify bot permissions in your server

---

**🎉 Your TrendForge Discord Bot is now ready to provide premium fashion shopping experiences!** 