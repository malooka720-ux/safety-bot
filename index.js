const {
  Client,
  GatewayIntentBits,
  ActionRowBuilder,
  ButtonBuilder,
  ButtonStyle,
  PermissionsBitField
} = require('discord.js');

const client = new Client({
  intents: [
    GatewayIntentBits.Guilds,
    GatewayIntentBits.GuildMessages,
    GatewayIntentBits.MessageContent
  ]
});

// Replace these with your Discord channel IDs
const WATCH_CHANNEL_ID = '1586783343067013180';
const STAFF_CHANNEL_ID = '1586782814941216789';

client.on('messageCreate', async (message) => {
  if (!message.guild || message.author.bot) return;
  if (message.channelId !== WATCH_CHANNEL_ID) return;

  const staffChannel = await message.guild.channels.fetch(STAFF_CHANNEL_ID);
  if (!staffChannel) return;

  const row = new ActionRowBuilder().addComponents(
    new ButtonBuilder()
      .setCustomId(`ban_${message.author.id}`)
      .setLabel('Confirm Ban')
      .setStyle(ButtonStyle.Danger)
  );

  await staffChannel.send({
    content: `A message was sent in the restricted channel by **${message.author.tag}** (ID: ${message.author.id}).`,
    components: [row]
  });
});

client.on('interactionCreate', async (interaction) => {
  if (!interaction.isButton()) return;
  if (!interaction.customId.startsWith('ban_')) return;

  if (!interaction.memberPermissions.has(
    PermissionsBitField.Flags.BanMembers
  )) {
    return interaction.reply({
      content: 'You do not have permission to ban members.',
      ephemeral: true
    });
  }

  const userId = interaction.customId.slice(4);

  try {
    await interaction.guild.members.ban(userId);
    await interaction.update({
      content: `User ${userId} was banned by ${interaction.user.tag}.`,
      components: []
    });
  } catch (error) {
    await interaction.reply({
      content: 'Ban failed. Check the bot permissions and role position.',
      ephemeral: true
    });
  }
});

client.login(process.env.DISCORD_TOKEN);
