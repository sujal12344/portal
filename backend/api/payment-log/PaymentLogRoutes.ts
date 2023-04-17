import express from 'express';
import { Schema } from 'mongoose';
import bodyParser from 'body-parser';
import { cacheMongoose } from '../../models/mongo';
import { isNotVoid } from '$shared/utils';

const collection = process.env.PAYMENTLOG_COLLECTION || 'payment-log';

const PaymentLogRoutes = express.Router();

PaymentLogRoutes.use(bodyParser.json());

export enum IPaymentLogStatus {
    fundsSent = 'Confirmation of funds sent',
    moneyArrived = 'Money arrived',
    inactiveDeposit = 'Inactive deposit',
    eggsTransferred = 'Eggs transferred',
    translationError = 'Translation error',
}

export enum IPaymentType {
    crypto = 'Crypto',
    bankCard = 'Bank Card',
}

export interface IPaymentLog {
    _id?: string;
    timeStart: number;
    address: string;
    price: number;
    currency: string;
    status: string;
    receivedAmount?: number;

    type?: IPaymentType;
    reservation?: string;
    eggAmount?: number;
    uuid?: string;
    meta?: any;
}

const PaymentLogSchema = new Schema<IPaymentLog>(
    {
        timeStart: { type: Number },
        address: { type: String },
        price: { type: Number },
        currency: { type: String },
        status: { type: String },
        receivedAmount: { type: Number },

        type: { type: String, required: false },
        reservation: { type: String, required: false },
        eggAmount: { type: Number, required: false },
        uuid: { type: String, required: false, index: true },
        meta: { type: Schema.Types.Mixed, required: false },
    },
    { strict: false },
);

export const PaymentLogModel = cacheMongoose.model(collection, PaymentLogSchema);

PaymentLogRoutes.get('/payment-log', (req, res) => {
    PaymentLogModel.find({ address: req.query.address as string }, (error, person) => {
        if (error) {
            return res.status(404).json({ status: 0, error });
        }
        res.status(200).json({ status: 1, data: person });
    });
});

PaymentLogRoutes.post('/payment-log', (req, res) => {
    const { timeStart, address, price, currency, status, receivedAmount } = req.body;

    const data: IPaymentLog = {
        timeStart: parseInt(timeStart, 10),
        address,
        price: parseInt(price, 10),
        currency,
        status,
    };

    if (isNotVoid(receivedAmount)) {
        data.receivedAmount = parseInt(receivedAmount, 10);
    }

    PaymentLogModel.findOneAndUpdate(
        { timeStart: data.timeStart, address: data.address },
        { $set: data },
        { upsert: true, new: true },
        (error) => {
            if (error) {
                return res.status(500).json({ status: 0, error });
            }
            res.status(200).json({ status: 1 });
        },
    );
});

export default PaymentLogRoutes;
