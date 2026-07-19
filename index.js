const express = require('express');
const app = express();
const port = process.env.PORT || 3000;

app.get('/', (req, res) => res.send('Trick City Bot is Online 24/7!'));
app.listen(port, () => console.log(`سيرفر الويب يعمل بنجاح على منفذ ${port}`));

require('dotenv').config();
const { Client, GatewayIntentBits, EmbedBuilder } = require('discord.js');

const client = new Client({
    intents: [
        GatewayIntentBits.Guilds,
        GatewayIntentBits.GuildMessages,
        GatewayIntentBits.MessageContent,
        GatewayIntentBits.GuildMembers
    ]
});

client.once('ready', () => {
    console.log(`✅ تم تشغيل البوت بنجاح باسم: ${client.user.tag}`);
});

client.on('messageCreate', async (message) => {
    if (message.author.bot) return;

    if (message.content.startsWith('!dmall ')) {
        if (!message.member.permissions.has('ManageMessages')) {
            return message.reply('❌ ليس لديك الصلاحية لاستخدام هذا الأمر البرمجي.');
        }

        const customMessage = message.content.replace('!dmall ', '');

        try {
            const statusMessage = await message.reply('⏳ جاري جلب قائمة الأعضاء وبدء الإرسال الجماعي المنسق...');
            const members = await message.guild.members.fetch();
            let successCount = 0;
            let failCount = 0;

            const embedAnnouncement = new EmbedBuilder()
                .setColor(0x9AFEFF)
                .setTitle(`- ${message.guild.name}  |  Administration`)
                .setDescription(customMessage);

            for (const [memberId, member] of members) {
                if (member.user.bot) continue;
                try {
                    await member.send({ embeds: [embedAnnouncement.toJSON()] });
                    successCount++;
                } catch (err) {
                    failCount++;
                }
            }

            await statusMessage.edit(`✅ **اكتمل إرسال الإعلان المنسق في الخاص بنجاح!**\n📥 تم التسليم لـ: \`${successCount}\` عضو.\n❌ تعذر التسليم لـ: \`${failCount}\` عضو.`);
        } catch (error) {
            console.error(error);
            message.reply("❌ حدث خطأ داخلي أثناء جلب الأعضاء.");
        }
    }
});

client.login(process.env.DISCORD_TOKEN);
