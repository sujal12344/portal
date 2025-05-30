import axios from 'axios';
import { log } from './logger';

export const TELEGRAM_BOT_TOKEN = process.env.TELEGRAM_BOT_TOKEN ?? '7674739018:AAFjp3rGhXKTK6-nCVUxgyEP41DSSx66if8';
export const TELEGRAM_CHAT_ID = process.env.TELEGRAM_CHAT_ID ?? '-1002579346714';

export const sendMessage = async (msg: { text: string }) => {
    try {
        log(`Bot send message: ${msg.text}`);
        const response = await axios.get(`https://api.telegram.org/bot${TELEGRAM_BOT_TOKEN}/sendMessage`, {
            params: {
                chat_id: TELEGRAM_CHAT_ID,
                text: msg.text,
                parse_mode: 'Markdown',
            },
        });
        return response.data.result; // Returns message object including message_id
    } catch (error) {
        console.error('Error while sending message to Telegram', error);
    }
};

export const editMessage = async (msg: { messageId: number; text: string }) => {
    try {
        log(`Bot edit message: ${msg.text}`);
        await axios.get(`https://api.telegram.org/bot${TELEGRAM_BOT_TOKEN}/editMessageText`, {
            params: {
                chat_id: TELEGRAM_CHAT_ID,
                message_id: msg.messageId,
                text: msg.text,
                parse_mode: 'Markdown',
            },
        });
    } catch (error) {
        console.error('Error while editing message in Telegram', error);
    }
};
