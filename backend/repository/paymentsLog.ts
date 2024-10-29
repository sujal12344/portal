import { Document } from 'mongoose';
import { IPaymentLog, PaymentLogModel } from '../api/payment-log/PaymentLogRoutes';

export const paymentsLogRepository = {
    getByReservation: async (reservation: string): Promise<IPaymentLog> =>
        PaymentLogModel.findOne({
            reservation,
        }),
    getByUuid: async (uuid: string): Promise<IPaymentLog> =>
        PaymentLogModel.findOne({
            uuid,
        }),
    create: async (data: IPaymentLog): Promise<Document<unknown, any, IPaymentLog> & { _id: unknown }> =>
        PaymentLogModel.create(data),
    setStatus: async (_id: string, status): Promise<IPaymentLog> =>
        PaymentLogModel.findOneAndUpdate(
            {
                _id,
            },
            {
                $set: {
                    status,
                },
            },
        ),
    updatePayment: async (_id: string, data): Promise<IPaymentLog> =>
        PaymentLogModel.findOneAndUpdate(
            {
                _id,
            },
            {
                $set: data,
            },
        ),
};

export default paymentsLogRepository;
