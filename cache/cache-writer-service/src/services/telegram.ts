import { log } from './logger';
import axios from 'axios';

export const TELEGRAM_BOT_TOKEN = process.env.TELEGRAM_BOT_TOKEN ?? '6722187123:AAET148cqVM8BaPWllBa8Tn3Br5_oZtA2Z8';
export const TELEGRAM_CHAT_ID = process.env.TELEGRAM_CHAT_ID ?? '-4016398016';

export const sendMessage = async (msg: { text: string }) => {
    try {
        log(`Bot send message: ${msg.text}`);
        return await axios.get(
            `https://api.telegram.org/bot${TELEGRAM_BOT_TOKEN}/sendMessage?chat_id=${TELEGRAM_CHAT_ID}&text=${msg.text}`,
        );
    } catch (error) {
        console.error('Error while sending message to telegram', error);
    }
};
