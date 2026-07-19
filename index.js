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

    // ==================== [ 1. أمر التبنيّد (BAN) ] ====================
    if (message.content.startsWith('!ban')) {
        // التحقق من صلاحيات المشرف
        if (!message.member.permissions.has('BanMembers')) {
            return message.reply('❌ ليس لديك صلاحية حظر الأعضاء (Ban Members).');
        }

        const user = message.mentions.users.first();
        if (!user) return message.reply('❌ يرجى منشنة العضو المراد حظره! (مثال: !ban @user السبب)');

        const member = message.guild.members.cache.get(user.id);
        if (member && !member.bannable) {
            return message.reply('❌ لا يمكنني حظر هذا العضو! قد يكون لديه رتبة أعلى مني أو مساوية لي.');
        }

        const reason = message.content.split(' ').slice(2).join(' ') || 'لم يتم ذكر سبب.';

        try {
            // إرسال رسالة للعضو في الخاص أولاً قبل الحظر لقراءة السبب
            const embedUser = new EmbedBuilder()
                .setColor(0x9AFEFF)
                .setTitle(`- ${message.guild.name}  |  Ban Notice`)
                .setDescription(`🚫 تم حظرك (تبنيدك) نهائياً من السيرفر.\n**السبب:** ${reason}`);
            await user.send({ embeds: [embedUser.toJSON()] }).catch(() => null);

            // تنفيذ الحظر الفعلي
            await message.guild.members.ban(user, { reason: reason });

            const embedSuccess = new EmbedBuilder()
                .setColor(0x9AFEFF)
                .setDescription(`✅ تم بنجاح حظر العضو **${user.username}** من السيرفر.\n**السبب:** ${reason}`);
            message.channel.send({ embeds: [embedSuccess.toJSON()] });
        } catch (error) {
            console.error(error);
            message.reply('❌ حدث خطأ داخلي أثناء محاولة تنفيذ أمر الحظر.');
        }
    }

    // ==================== [ 2. أمر الطرد (KICK) ] ====================
    if (message.content.startsWith('!kick')) {
        if (!message.member.permissions.has('KickMembers')) {
            return message.reply('❌ ليس لديك صلاحية طرد الأعضاء (Kick Members).');
        }

        const user = message.mentions.users.first();
        if (!user) return message.reply('❌ يرجى منشنة العضو المراد طرده! (مثال: !kick @user السبب)');

        const member = message.guild.members.cache.get(user.id);
        if (member && !member.kickable) {
            return message.reply('❌ لا يمكنني طرد هذا العضو! قد يكون لديه رتبة أعلى مني أو مساوية لي.');
        }

        const reason = message.content.split(' ').slice(2).join(' ') || 'لم يتم ذكر سبب.';

        try {
            const embedUser = new EmbedBuilder()
                .setColor(0x9AFEFF)
                .setTitle(`- ${message.guild.name}  |  Kick Notice`)
                .setDescription(`🚪 تم طردك من السيرفر.\n**السبب:** ${reason}`);
            await user.send({ embeds: [embedUser.toJSON()] }).catch(() => null);

            await member.kick(reason);

            const embedSuccess = new EmbedBuilder()
                .setColor(0x9AFEFF)
                .setDescription(`✅ تم بنجاح طرد العضو **${user.username}** من السيرفر.\n**السبب:** ${reason}`);
            message.channel.send({ embeds: [embedSuccess.toJSON()] });
        } catch (error) {
            console.error(error);
            message.reply('❌ حدث خطأ داخلي أثناء محاولة تنفيذ أمر الطرد.');
        }
    }

    // ==================== [ 3. أمر التحذير (WARN) ] ====================
    if (message.content.startsWith('!warn')) {
        if (!message.member.permissions.has('ManageMessages')) {
            return message.reply('❌ ليس لديك صلاحية تحذير الأعضاء (Manage Messages).');
        }

        const user = message.mentions.users.first();
        if (!user) return message.reply('❌ يرجى منشنة العضو المراد تحذيره! (مثال: !warn @user السبب)');

        const reason = message.content.split(' ').slice(2).join(' ') || 'لم يتم ذكر سبب.';

        try {
            // إرسال التحذير في خاص العضو
            const embedUser = new EmbedBuilder()
                .setColor(0x9AFEFF)
                .setTitle(`- ${message.guild.name}  |  Warning Notice`)
                .setDescription(`⚠️ لقد تلقيت تحذيراً رسمياً من الإدارة.\n**السبب:** ${reason}`);
            await user.send({ embeds: [embedUser.toJSON()] }).catch(() => null);

            // إرسال تأكيد التحذير في القناة العامة
            const embedSuccess = new EmbedBuilder()
                .setColor(0x9AFEFF)
                .setDescription(`⚠️ تم توجيه تحذير رسمي للعضو **${user.username}** بنجاح.\n**السبب:** ${reason}`);
            message.channel.send({ embeds: [embedSuccess.toJSON()] });
        } catch (error) {
            console.error(error);
            message.reply('❌ حدث خطأ داخلي أثناء محاولة تنفيذ أمر التحذير.');
        }
    }

    // ==================== [ 4. أمر الإعلان الجماعي (DMALL) ] ====================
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
