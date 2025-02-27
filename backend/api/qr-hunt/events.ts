import express, { Router } from 'express';

import { QR_HUNT_ERROR_CODE, QR_HUNT_EVENT } from '$shared/enums';

import QRHuntService from '../../services/QRHuntService';

const createEventRouter = (eventType: QR_HUNT_EVENT): Router => {
    const eventRouter = express.Router();
    const qrHuntService = new QRHuntService(eventType);

    eventRouter.get('/devices/:deviceId', async (req, res) => {
        const { deviceId } = req.params;
        const redeemedAmount = await qrHuntService.getRedeemedAmount({ deviceId });

        return res.status(200).json({
            redeemedAmount,
        });
    });

    eventRouter.get('/participants/:address', async (req, res) => {
        const { address } = req.params;
        const deviceId = req.header('Device-Id');

        await QRHuntService.addAddressToParticipant(address, deviceId);
        const { redeemedAmount, prize, isVerified } = await qrHuntService.getParticipant(address);

        return res.status(200).json({
            redeemedAmount,
            prize,
            isVerified,
        });
    });

    eventRouter.post('/codes/:code', async (req, res) => {
        const { code } = req.params;
        const { address, deviceId } = req.body;

        const { redeemedAmount } = await qrHuntService.redeemCode({ address, deviceId, code });

        return res.status(200).json({
            redeemedAmount,
        });
    });

    eventRouter.patch('/participants/:address', async (req, res) => {
        const { address } = req.params;
        const { phoneNumber } = req.body;

        await QRHuntService.updateParticipant({ address, phoneNumber });
        await QRHuntService.sendVerificationCode(phoneNumber);
        const { redeemedAmount, prize, isVerified } = await qrHuntService.getParticipant(address);

        return res.status(200).json({
            redeemedAmount,
            prize,
            isVerified,
        });
    });

    eventRouter.post('/participants/:address/prizes', async (req, res) => {
        const { address } = req.params;

        const { redeemedAmount, prize, isVerified } = await qrHuntService.getParticipant(address);

        if (!isVerified) {
            return res.status(400).json({
                error: {
                    code: QR_HUNT_ERROR_CODE.PHONE_NUMBER_NOT_VERIFIED,
                    message: 'Phone number is not verified yet',
                },
            });
        }

        if (prize) {
            return res.status(400).json({
                error: {
                    code: QR_HUNT_ERROR_CODE.PRIZE_ALREADY_CLAIMED,
                    message: 'Prize has already been claimed',
                },
            });
        }

        const claimedPrize = await qrHuntService.claimPrize(address);

        return res.status(200).json({
            redeemedAmount,
            prize: claimedPrize,
            isVerified,
        });
    });

    eventRouter.post('/participants/:address/verifications', async (req, res) => {
        const { address } = req.params;
        const { code } = req.body;

        try {
            const isValid = await QRHuntService.verifyCode(address, code);

            if (!isValid) {
                return res.status(400).json({
                    error: {
                        code: QR_HUNT_ERROR_CODE.WRONG_PHONE_NUMBER_VERIFICATION,
                        message: 'Wrong verification code',
                    },
                });
            }
        } catch (_) {
            return res.status(400).json({
                error: {
                    code: QR_HUNT_ERROR_CODE.VERIFICATION_CODE_EXPIRED,
                    message: 'Verification code has been expired',
                },
            });
        }

        const prize = await qrHuntService.claimPrize(address);

        return res.status(200).json({
            prize,
        });
    });

    eventRouter.use((error, req, res, _next) => {
        return res.status(500).json({
            error: {
                code: error.code,
                message: error.message,
            },
        });
    });

    return eventRouter;
};

export default createEventRouter;
