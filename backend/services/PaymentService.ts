// eslint-disable-next-line @typescript-eslint/no-require-imports
const sdk = require('api')('@wyre-hub/v4#41d27lb5edq3i');
import { getAssetID } from '$shared/domain/constants';
import { Estimated } from '$shared/services/prices-and-balance/types';
import { urlString } from '$shared/utils';
import { broadcast, transfer, waitForTx } from '@waves/waves-transactions';
import axios from 'axios';
import { v4 as uuid } from 'uuid';
import { IPaymentLogStatus, IPaymentType } from '../api/payment-log/PaymentLogRoutes';
import { APP_URL } from '../constants';
import paymentsLogRepository from '../repository/paymentsLog';
import customLog from '$shared/utils/customLog';

const USDT_ASSET_ID = getAssetID('USDT');
const EGG_ASSET_ID = getAssetID('EGG');
const EGG_TRANSFER_SEED = process.env.EGG_TRANSFER_SEED;
const EGG_ASSET_ID_PROD = process.env.EGG_ASSET_ID_PROD;
const SENDWYRE_ACCOUNT = process.env.SENDWYRE_ACCOUNT;
const ETHEREUM_DEST = process.env.ETHEREUM_DEST;
const SENDWYRE_SECRET = process.env.SENDWYRE_SECRET;
const ROUTING_SWOPFI_URL = process.env.ROUTING_SWOPFI_URL;
const NODE_URL = process.env.NODE_URL;
const ALLOWABLE_RATE_DEVIATION = 0.05;
const EGG_DECIMAL = 1e8;

export class PaymentService {
    async createPayment({ amount, eggAmount, address }): Promise<{ url: string }> {
        await this.validatePaymentPrice(eggAmount, amount);

        const id = uuid();
        const { url, reservation } = await this.createWalletOrderReservation({ amount, id });

        await paymentsLogRepository.create({
            address,
            reservation,
            type: IPaymentType.bankCard,
            currency: 'USD',
            status: IPaymentLogStatus.fundsSent,
            timeStart: Date.now(),
            price: amount.toFixed(2),
            eggAmount,
            uuid: id,
        });
        return { url };
    }

    async createWalletOrderReservation({ amount, id }): Promise<{ reservation: string; url: string }> {
        const redirectUrl = `${APP_URL}/api/v1/payment/${id}/success`;
        const failureRedirectUrl = `${APP_URL}/api/v1/payment/${id}/failed`;

        const { data } = await sdk.createWalletOrderReservation({
            lockFields: ['amount', 'destCurrency', 'dest', 'sourceCurrency'],
            amount,
            sourceCurrency: 'USD',
            destCurrency: 'USDT',
            referrerAccountId: SENDWYRE_ACCOUNT,
            dest: ETHEREUM_DEST,
            redirectUrl,
            failureRedirectUrl,
            autoRedirect: true,
            referenceId: id,
        });
        return data;
    }

    async handlePaymentFailed({ paymentId }: { paymentId: string }): Promise<void> {
        const paymentLog = await paymentsLogRepository.getByUuid(paymentId);

        await paymentsLogRepository.updatePayment(paymentLog._id, {
            status: IPaymentLogStatus.translationError,
        });
    }

    async handlePaymentSuccess({ paymentId, transferId }: { paymentId: string; transferId: string }): Promise<void> {
        const paymentLog = await paymentsLogRepository.getByUuid(paymentId);
        if (paymentLog.status !== IPaymentLogStatus.fundsSent) {
            throw new Error(`Invalid data`);
        }

        const { data: orderData } = await sdk.trackWidgetOrder({ transferId });

        if (
            orderData.failureReason ||
            orderData.destSrn !== ETHEREUM_DEST ||
            !this.isDeviationAllowable(orderData.destAmount, paymentLog.price)
        ) {
            throw new Error(`Invalid payment status`);
        }

        await paymentsLogRepository.updatePayment(paymentLog._id, {
            status: IPaymentLogStatus.moneyArrived,
            meta: orderData,
        });

        await this.sendEggsToUser(paymentLog.address, paymentLog.eggAmount);
        await paymentsLogRepository.setStatus(paymentLog._id, IPaymentLogStatus.eggsTransferred);
    }

    init = async (): Promise<void> => {
        sdk.auth(SENDWYRE_SECRET);
        this.subscribeWebhook();
    };

    private async sendEggsToUser(recipient, amount) {
        try {
            const transferTx = transfer(
                {
                    recipient,
                    amount,
                    assetId: EGG_ASSET_ID,
                },
                EGG_TRANSFER_SEED,
            );
            await broadcast(transferTx, NODE_URL);
            await waitForTx(transferTx.id, { apiBase: NODE_URL });
        } catch (e) {
            console.error('[ERROR][TRANSFER EGG]', e, transfer);
            throw new Error(e);
        }
    }

    private async subscribeWebhook() {
        const owner = `account:${SENDWYRE_ACCOUNT}`;
        const webhook = `${APP_URL}/api/v1/payment/webhook`;

        sdk.subscribetoaWebhook({
            subscribeTo: owner,
            notifyTarget: webhook,
        }).catch((err) => {
            customLog('[ERROR][SUBSCRIBE WEBHOOK]', 'red', err);
        });
    }

    private getEggToUSDTPrice = (amount: number): Promise<number> =>
        this.assetToAssetPrice(amount, USDT_ASSET_ID, EGG_ASSET_ID_PROD);

    private async validatePaymentPrice(eggAmount: number, amount: number) {
        const price = await this.getEggToUSDTPrice(eggAmount);

        if (!this.isDeviationAllowable((price * 100 * eggAmount).toFixed(2), amount)) {
            throw new Error('Invalid amount');
        }
    }

    private assetToAssetPrice = (amount: number, fromAssetId: string, toAssetId: string): Promise<number> => {
        if (fromAssetId === toAssetId) {
            return Promise.resolve(1);
        }
        console.info('ROUTING_SWOPFI_URLROUTING_SWOPFI_URL', amount);
        return axios
            .get<Estimated>(
                urlString(`${ROUTING_SWOPFI_URL}/v1/estimated`, {
                    amount_to: Math.round(amount * EGG_DECIMAL),
                    from: fromAssetId,
                    to: toAssetId,
                    slippage_tolerance: 0.1,
                }),
            )
            .then((result) => {
                if (typeof result.data.fromAmount !== 'number' && result.data.fromAmount.length) {
                    const sortByAmount = result.data.fromAmount.sort((a, b) => a.amount - b.amount);
                    const [cheapest] = sortByAmount;

                    const rate = cheapest.price.find(({ type }) => type === 'to-from')?.amount ?? 0;

                    return rate / EGG_DECIMAL;
                }

                return 0;
            })
            .catch(() => 0);
    };

    private isDeviationAllowable = (amount1, amount2): boolean => {
        return Math.abs(amount1 - amount2) / amount1 < ALLOWABLE_RATE_DEVIATION;
    };
}

const paymentService = new PaymentService();

export default paymentService;
