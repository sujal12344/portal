import { broadcast, massTransfer, waitForTx } from '@waves/waves-transactions';

import appConfigService from '../AppConfigService';
import sentryLoggerService, { SentryLoggingTags } from '../LoggerService';
import { configService } from '../config/ConfigService';
import { log } from '../utils';

const HUNT_TRANSFER_SEED = configService.getValue('HUNT_TRANSFER_SEED');

class PaymentsService {
    async massTransferSpices(batch: { address: string; amount: number }[]) {
        try {
            const spiceRewardMultiplier = appConfigService.getSpiceRewardMultiplier();

            const massTransferTx = massTransfer(
                {
                    transfers: batch.map((item) => {
                        return {
                            recipient: item.address,
                            amount: item.amount * spiceRewardMultiplier,
                        };
                    }),
                    assetId: configService.getValue('SPICE_ASSET_ID'),
                },
                HUNT_TRANSFER_SEED,
            );
            await broadcast(massTransferTx, configService.getValue('NODE_URL'));
            await waitForTx(massTransferTx.id, { apiBase: configService.getValue('NODE_URL') });
        } catch (e) {
            log('[ERROR][TRANSFER SPICE]', e, batch);
            sentryLoggerService.captureException(e, {
                tags: {
                    [SentryLoggingTags.PAYMENT_JOB]: true,
                },
                extra: {
                    batch,
                    message: 'Cannot transfer SPICE',
                },
            });
            throw new Error(e);
        }
    }
}

export const paymentsService = new PaymentsService();
