import express from 'express';
import { logError } from '$shared/services/log';
import { httpClientErrorHandler } from '$shared/domain/exceptions';
import authGuard from '../../middlewares/authGuard';
// import duckHuntService from '../../../src/services/api/duck-hunt';

const referralsRouter = express.Router();

referralsRouter.post('/referrer', authGuard, async (req, res) => {
    const { s, k, t } = req.query;
    const signature: string = <string>s;
    const publicKey: string = <string>k;
    const timestamp: number = +(<string>t);
    const address = res.locals.address;
    const body = req.body;
    //TODO: implement logic
    try {
        if (address != body.user) {
            return res.status(404).json({
                error: 'Auth and user dont match!',
            });
        }
        // const userInfo = await duckHuntService.fetchHuntUserInfo({
        //     address,
        //     authSignature: { publicKey, signature, timestamp },
        // });
        console.log('[STORING REFERRER]', body, address, signature, publicKey, timestamp);
        return res.status(200).json({
            body,
        });
    } catch (e) {
        logError(e, '[ERROR][STORING REFERRER]');
        httpClientErrorHandler(e, res);
    }
});

export default referralsRouter;
