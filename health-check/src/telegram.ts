import TelegramBot from 'node-telegram-bot-api';
import { TELEGRAM_BOT_TOKEN, TELEGRAM_CHAT_ID } from './constants';
import logger from './logger';

export const bot = new TelegramBot(TELEGRAM_BOT_TOKEN, { polling: true });

bot.on('message', (msg) => {
    const chatId = msg.chat.id;
    logger.info(`Bot receive message: ${msg.text}`);

    bot.sendMessage(chatId, 'I am alive!');
});

export const sendMessage = (msg) => {
    logger.info(`Bot send message: ${msg.text}`);

    bot.sendMessage(TELEGRAM_CHAT_ID, msg);
};
