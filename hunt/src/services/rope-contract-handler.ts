import boostersService from '../BoostersService';
import { configService } from '../config/ConfigService';
import { ContractDataUpdate } from '../types';
import { log } from '../utils';

const ROPE_DAPP_ADDRESS = configService.getValue('ROPE_DAPP_ADDRESS');

/**
 * Handle rope contract updates for booster activation
 * This replaces the side effect that was in ropeStorage
 */
export const handleRopeContractUpdates = async (dataEntries: ContractDataUpdate[]): Promise<void> => {
    const ropeUpdates = dataEntries.filter(({ address }) => address === ROPE_DAPP_ADDRESS);

    for (const update of ropeUpdates) {
        // Handle booster activation
        if (update.key?.startsWith('booster_')) {
            try {
                const { boosterType, userAddress } = extractBoosterData(update.key);
                const boosterId = update.value as string;

                log('[ROPE_BOOSTER_ACTIVATION]', { boosterType, userAddress, boosterId });

                await boostersService.activateBooster({
                    userAddress,
                    boosterType,
                    boosterId,
                });
            } catch (e) {
                log('[ERROR][ROPE_BOOSTER_ACTIVATION]', update.key, e);
            }
        }
    }
};

/**
 * Extract booster data from rope contract key
 * Key format: booster_{boosterType}_{userAddress}_{randomId}
 */
function extractBoosterData(key: string): { userAddress: string; boosterType: string } {
    const parts = key.split('_');
    const userAddress = parts[parts.length - 2];
    const boosterType = parts.slice(1, -2).join('_');
    return { userAddress, boosterType };
}
