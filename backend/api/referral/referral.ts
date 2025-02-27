import { httpClientErrorHandler } from '$shared/domain/exceptions';
import { logError } from '$shared/services/log';
import express from 'express';
import authGuard from '../../middlewares/authGuard';
import collectiveFarmService from '../../services/CollectiveFarmService';
import duckHuntService from '../../services/DuckHuntService';
import referralService from '../../services/ReferralService';

const referralsRouter = express.Router();

referralsRouter.post('/referrer', authGuard, async (req, res) => {
    const { s, k, t } = req.query;
    const signature: string = <string>s;
    const publicKey: string = <string>k;
    const timestamp: number = +(<string>t);
    const address = res.locals.address;
    const body = req.body;
    try {
        if (address != body.user) {
            return res.status(404).json({
                error: 'Auth and user dont match!',
            });
        }

        if (body.user === body?.referrer) {
            return res.status(404).json({
                error: 'User and referrer are the same!',
            });
        }

        const userInfo = await duckHuntService.fetchHuntUserInfo({
            address,
            authSignature: { publicKey, signature, timestamp },
        });
        const referrer = await referralService.getReffererByReferral(address);

        if (userInfo['experience']) {
            return res.status(200).json({
                body,
                userInfo,
                msg: 'Old user, not creating referral!',
            });
        }
        if (referrer) {
            return res.status(200).json({
                body,
                userInfo,
                msg: 'Referrer already registered!',
            });
        }
        const isCollectiveFarm = await collectiveFarmService.checkIsCollectiveFarm(address);
        if (isCollectiveFarm) {
            return res.status(200).json({
                body,
                userInfo,
                msg: 'User is a collective farm!',
            });
        }
        console.info('[STORING REFERRER]', body, address, userInfo, referrer);

        referralService.insertReferral({ address: body.user, referrer: body.referrer });

        return res.status(200).json({
            body,
            userInfo,
            msg: 'Referral created!',
        });
    } catch (e) {
        logError(e, '[ERROR][STORING REFERRER]');
        httpClientErrorHandler(e, res);
    }
});

referralsRouter.get('/referrer/ranking', async (req, res) => {
    const referrer = await referralService.getRankingReferrals();
    return res.status(200).json(referrer);
});

referralsRouter.get('/referrer/:address', async (req, res) => {
    const { address } = req.params;

    const referrer = await referralService.getReferralsbyReferrer(address);
    return res.status(200).json(referrer);
});

referralsRouter.get('/referrerByReferral/:address', async (req, res) => {
    const { address } = req.params;
    const referrer = await referralService.getReffererByReferral(address);
    return res.status(200).json(referrer);
});

export default referralsRouter;
