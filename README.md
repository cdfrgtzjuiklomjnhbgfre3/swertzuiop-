# 🔥 TrendForge Discord Bot

A premium Discord bot for managing an exclusive fashion reselling server with advanced moderation tools, professional ticket system, and secure purchase processing.

## Features

### 🛡️ Moderation Commands
- **`/kick`** - Kick users from the server with DM notification
- **`/timeout`** - Timeout users for specified duration with DM notification  
- **`/ban`** - Ban users from the server with DM notification
- All moderation actions are logged and require moderator role

### 🎫 Premium Ticket System
- **`/dashboard`** - Professional shop interface with category selection
- Automatic ticket creation with customer data storage
- Advanced ticket claiming system for moderators
- Ticket closing with detailed reasons
- Professional embeds with TrendForge branding

### 💎 Secure Purchase Processing
- **`/buy`** - Start premium purchase process in ticket channels
- Accept/Decline/Pause transaction options
- Automatic customer notifications via DM with detailed information
- Real-time purchase status tracking and updates

### 📊 Advanced Database & Logging
- JSON-based database using lowdb with customer persistence
- Comprehensive moderation action logging
- Ticket statistics and customer tracking
- Automatic backup system with maintenance utilities
- Data cleanup and management tools

## Setup Instructions

### 1. Prerequisites
- Node.js 16.9.0 or higher
- Discord Bot Token
- Discord Application with proper permissions

### 2. Installation

1. **Clone or download the project**
   ```bash
   git clone <repository-url>
   cd rap-fashion-discord-bot
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Configure the bot**
   - Edit `config.json` with your bot details:
     ```json
     {
       "token": "YOUR_BOT_TOKEN_HERE",
       "clientId": "YOUR_CLIENT_ID_HERE", 
       "guildId": "YOUR_GUILD_ID_HERE",
       "moderatorRoleId": "1401212903960477857",
       "ticketCategoryId": "1401229212643491941",
       "serverLogo": "https://example.com/server-logo.png"
     }
     ```

4. **Set up Discord Application**
   - Go to [Discord Developer Portal](https://discord.com/developers/applications)
   - Create a new application
   - Go to "Bot" section and create a bot
   - Copy the bot token to `config.json`
   - Enable required intents:
     - Server Members Intent
     - Message Content Intent
   - Go to "OAuth2" → "URL Generator"
   - Select scopes: `bot`, `applications.commands`
   - Select permissions: `Administrator` (or specific permissions)
   - Use the generated URL to invite the bot to your server

5. **Deploy slash commands**
   ```bash
   node deploy-commands.js
   ```

6. **Start the bot**
   ```bash
   npm start
   ```

### 3. Server Setup

1. **Create the moderator role**
   - Create a role with ID: `1401212903960477857`
   - Or update the ID in `config.json` to match your role

2. **Create ticket category**
   - Create a category with ID: `1401229212643491941`
   - Or update the ID in `config.json` to match your category

3. **Set up bot permissions**
   - Ensure the bot has these permissions:
     - Manage Channels
     - Manage Roles
     - Send Messages
     - Embed Links
     - Use Slash Commands
     - Kick Members
     - Ban Members
     - Moderate Members

## Usage

### For Customers
1. Use `/dashboard` to open the shop interface
2. Select a category (Accessories, Shoes, Clothes, Other)
3. A ticket will be created automatically
4. Provide your Paysafe Card code in the ticket
5. Wait for moderator response

### For Moderators
1. **Moderation**: Use `/kick`, `/timeout`, `/ban` commands
2. **Ticket Management**: 
   - Click "Claim this ticket" to take ownership
   - Use `/buy` to start purchase process
   - Use buttons to accept/decline/timeout customers
   - Click "End this ticket" to close tickets
3. **All actions require the moderator role**

## File Structure

```
rap-fashion-discord-bot/
├── commands/           # Slash command files
│   ├── kick.js
│   ├── timeout.js
│   ├── ban.js
│   ├── dashboard.js
│   └── buy.js
├── events/             # Event handlers
│   └── interactionCreate.js
├── utils/              # Utility functions
│   └── database.js
├── data/               # Database files (auto-created)
├── backups/            # Backup files (auto-created)
├── config.json         # Configuration
├── index.js            # Main bot file
├── deploy-commands.js  # Command deployment
├── package.json        # Dependencies
└── README.md           # This file
```

## Configuration

### Colors
The bot uses different colors for different actions:
- **Red** (`#FF0000`): Bans, errors
- **Orange** (`#FFA500`): Timeouts, warnings  
- **Yellow** (`#FFFF00`): Kicks
- **Green** (`#00FF00`): Success actions
- **Blue** (`#0099FF`): Info, dashboard

### Permissions
- **Moderator Role**: Required for all moderation commands
- **Ticket Category**: Where new tickets are created
- **Bot Permissions**: Administrator or specific permissions

## Database Features

### Automatic Logging
- All moderation actions are logged
- Ticket creation and status changes
- Purchase processing actions

### Statistics
- Total tickets created
- Open/claimed/closed tickets
- Moderation action counts
- Backup timestamps

### Maintenance
- Automatic cleanup of old tickets (30+ days)
- Automatic cleanup of old logs (90+ days)
- Manual backup creation

## Troubleshooting

### Common Issues

1. **Bot not responding to commands**
   - Check if commands are deployed: `node deploy-commands.js`
   - Verify bot token in `config.json`
   - Check bot permissions in Discord

2. **Permission errors**
   - Ensure bot has required permissions
   - Check moderator role ID in `config.json`
   - Verify ticket category ID

3. **Database errors**
   - Check if `data/` directory exists
   - Ensure write permissions
   - Restart bot if database is corrupted

### Logs
- Check console output for error messages
- Database logs are stored in `data/db.json`
- Backup files are in `backups/` directory

## Additional Features

### Suggested Improvements
1. **Logging Channel**: Send moderation logs to a specific channel
2. **Notification System**: Alert moderators of new tickets
3. **Analytics Dashboard**: Web interface for statistics
4. **Auto-moderation**: Automatic detection of rule violations
5. **Inventory System**: Track available items
6. **Payment Verification**: Integrate with Paysafe API
7. **Multi-language Support**: Support for different languages

### Security Features
- Role-based permission system
- Input validation and sanitization
- Error handling and logging
- Secure database storage
- Automatic backup system

## Support

For issues or questions:
1. Check the troubleshooting section
2. Review console logs for errors
3. Verify configuration settings
4. Ensure all dependencies are installed

## License

This project is licensed under the MIT License.

---

**Rap Fashion Discord Bot** - Professional wrap selling server management 