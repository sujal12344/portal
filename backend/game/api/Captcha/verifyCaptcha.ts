import axios from 'axios';
import * as querystring from 'querystring';
import { getCacheData, removeCachedData, setCacheData } from '../../../cache';

const CAPTCHA_TTL = 60_000 * 2; // 10 minutes

export default async function verifyCaptcha(token: string, invalidate = false): Promise<void> {
    if (process.env.NODE_ENV !== 'production') return;
    let response: any;
    const alreadyVerifiedIn = await getCacheData<number>(`captcha_verified_${token}`);

    if (alreadyVerifiedIn && alreadyVerifiedIn + CAPTCHA_TTL > Date.now()) {
        if (invalidate) await removeCachedData(`captcha_verified_${token}`).catch();
        return;
    }

    try {
        response = await axios.post(
            'https://www.google.com/recaptcha/api/siteverify',
            querystring.stringify({
                secret: process.env.RECAPTCHA_SECRET,
                response: token,
            }),
            { headers: { 'content-type': 'application/x-www-form-urlencoded' } },
        );
    } catch (e) {
        console.error(e);
        return; // allow when request fails
    }

    if (!response.data.success) throw new Error();
    const hostname = process.env.NODE_ENV === 'production' ? 'wavesducks.com' : 'localhost';
    if (response.data.hostname !== hostname) throw new Error();
    await setCacheData(`captcha_verified_${token}`, Date.now(), CAPTCHA_TTL);
}
