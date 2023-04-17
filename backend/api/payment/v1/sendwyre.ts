import express from 'express';
import { adminHuntAuthGuard } from '../../../middlewares/authGuard';
import paymentService from '../../../services/PaymentService';

const sendwyreRouter = express.Router();

sendwyreRouter.get('/:paymentId/success', async (req, res) => {
    const { paymentId } = req.params;
    const { transferId } = req.query;

    await paymentService.handlePaymentSuccess({ paymentId, transferId: transferId as string });
    res.sendStatus(200);
});

sendwyreRouter.get('/:paymentId/failed', async (req, res) => {
    const { paymentId } = req.params;
    await paymentService.handlePaymentFailed({ paymentId });
    res.sendStatus(200);
});

sendwyreRouter.get('/webhook', async (req, res) => {
    res.sendStatus(200);
    // TODO: handle
});

sendwyreRouter.post('/create-payment', adminHuntAuthGuard, async (req, res) => {
    const { amount, userAddress: address, eggAmount } = req.body;

    const result = await paymentService.createPayment({
        amount,
        address,
        eggAmount,
    });
    res.status(200).json(result);
});

export default sendwyreRouter;
