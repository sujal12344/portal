import express from 'express';

import { adminHuntAuthGuard } from '../middlewares/authGuard';
import huntServiceGuard from '../middlewares/hunt-service-guard';
import adminService from '../services/AdminService';
import ducklingsService from '../services/DucklingsService';
import { updateMarketplaceJob } from '../cron';
import { log } from 'console';

const adminRouter = express.Router();

adminRouter.get('/admin/known-addresses/:address', huntServiceGuard, async (req, res) => {
    const { address } = req.params;

    try {
        const knownAddress = await adminService.getKnownAddressInfo(address);

        res.status(200).json({ entity: knownAddress });
    } catch (e) {
        res.status(500).json({ entity: null, error: e });
    }
});

adminRouter.get('/trigger-marketplace-update', async (req, res) => {
    try {
        log('Admin: Manually triggering marketplace update job');
        updateMarketplaceJob.start();
        res.json({
            success: true,
            message: 'Marketplace update job triggered successfully',
        });
    } catch (error) {
        const errorMessage = error instanceof Error ? error.message : 'Unknown error';
        log('Admin: Error triggering marketplace update:', error);
        res.status(500).json({
            success: false,
            error: errorMessage,
        });
    }
});

adminRouter.get('/admin/known-addresses', huntServiceGuard, async (req, res) => {
    try {
        const knownAddresses = await adminService.getKnownAddresses();

        res.status(200).json({ data: knownAddresses });
    } catch (e) {
        res.status(500).json({ data: [], error: e });
    }
});

adminRouter.post('/admin/known-addresses', adminHuntAuthGuard, express.json(), async (req, res) => {
    try {
        const knownAddress = await adminService.createKnownAddresses(req.body);

        res.status(200).json({ entity: knownAddress });
    } catch (e) {
        res.status(500).json({ entity: null, error: e });
    }
});

adminRouter.post('/admin/clean-duckling', adminHuntAuthGuard, express.json(), async (req, res) => {
    try {
        const deleteResult = await ducklingsService.cleanFaultyDuckling(req.body);
        const data = {
            body: req.body,
            ownerShipDelete: deleteResult.ownerShipDelete.deletedCount,
            nftsModelDelete: deleteResult.nftsModelDelete.deletedCount,
            ducklingsPropsModel: deleteResult.ducklingsPropsModel.deletedCount,
            status: 200,
        };

        res.status(200).json(data);
    } catch (e) {
        res.status(500).json({ status: 500, error: e });
    }
});

adminRouter.put('/admin/known-addresses/:address', adminHuntAuthGuard, express.json(), async (req, res) => {
    const { address } = req.params;

    try {
        const knownAddress = await adminService.replaceKnownAddress(address, req.body);

        res.status(200).json({ entity: knownAddress });
    } catch (e) {
        res.status(500).json({ entity: null, error: e });
    }
});

adminRouter.patch('/admin/known-addresses/:address', adminHuntAuthGuard, express.json(), async (req, res) => {
    const { address } = req.params;

    try {
        const knownAddress = await adminService.updateKnownAddress({ address, ...req.body });

        res.status(200).json({ entity: knownAddress });
    } catch (e) {
        res.status(500).json({ entity: null, error: e });
    }
});

adminRouter.get('/admin/known-of-refferer', huntServiceGuard, express.json(), async (req, res) => {
    try {
        const knownOfRefferer = await adminService.getKnownReferrersAddresses();

        res.status(200).json({ entity: knownOfRefferer });
    } catch (e) {
        res.status(500).json({ entity: null, error: e });
    }
});

adminRouter.patch('/admin/known-of-refferer/:address', adminHuntAuthGuard, express.json(), async (req, res) => {
    const { address } = req.params;

    try {
        const knownAddress = await adminService.updateKnownReferrersAddress({ address, ...req.body });

        res.status(200).json({ entity: knownAddress });
    } catch (e) {
        res.status(500).json({ entity: null, error: e });
    }
});

adminRouter.get('/admin/known-of-refferer/:address', huntServiceGuard, async (req, res) => {
    const { address } = req.params;

    try {
        const knownAddress = await adminService.getKnownReferrersAddressInfo(address);

        res.status(200).json({ entity: knownAddress });
    } catch (e) {
        res.status(500).json({ entity: null, error: e });
    }
});

adminRouter.get('/admin/known-of-refferer-addresses', huntServiceGuard, async (req, res) => {
    try {
        const knownAddresses = await adminService.getKnownReferrersAddresses();

        res.status(200).json({ data: knownAddresses });
    } catch (e) {
        res.status(500).json({ data: [], error: e });
    }
});

adminRouter.post('/admin/known-of-refferer', adminHuntAuthGuard, express.json(), async (req, res) => {
    try {
        const knownAddress = await adminService.createKnownReferrersAddresses(req.body);

        res.status(200).json({ entity: knownAddress });
    } catch (e) {
        res.status(500).json({ entity: null, error: e });
    }
});

export default adminRouter;
