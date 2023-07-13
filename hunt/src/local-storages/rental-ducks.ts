import { configService } from '../config/ConfigService';
import { log, measureTimeSpent } from '../utils';
import rentalDucksServices from '../services/rental-ducks';
import { ContractDataUpdate } from '../types';

class RentalDucksContractDataStorage {
    protected ADDRESS = configService.getValue('RENT_DAPP_ADDRESS');

    init = async () => {
        const { start, logTime } = measureTimeSpent();
        start('[RENTAL DUCKS STORAGE][SYNC] Getting rental ducks...');
        const rentalDucks = await rentalDucksServices.getAllRentalDucks();

        if (rentalDucks.length === 0) {
            log('[RENTAL DUCKS STORAGE][SYNC] FOUND NO WITHOUT HUNT PROPS');
            return;
        } else {
            logTime((spentTime) => [
                '[RENTAL DUCKS STORAGE][SYNC] Got',
                rentalDucks.length,
                'ducks without hunt props',
                spentTime.fromLast,
                'seconds',
            ]);
        }
        try {
            const ducksWithHuntProperties = await rentalDucksServices.getDuckHuntProperties(
                rentalDucks.map((duck) => duck.duckId),
            );
            await rentalDucksServices.saveDuckHuntProperties(ducksWithHuntProperties);
            logTime((spentTime) => ['[DUCKS STORAGE][SYNC] Finished sync in', spentTime.fromLast, 'seconds']);
        } catch (err) {
            log('[ERROR][DUCKS STORAGE][SYNC]', err);
        }
    };

    parseUpdates = async (dataEntryUpdates: ContractDataUpdate[]) => {
        const contractDataUpdates = dataEntryUpdates.filter(({ address }) => address === this.ADDRESS);

        if (contractDataUpdates.length === 0) {
            return;
        }

        try {
            for (const update of contractDataUpdates) {
                if (update.value === 'IDLE' && update.key.startsWith('duck_') && update.key.endsWith('_status')) {
                    const duckId = update.key.replace('duck_', '').replace('_status', '');
                    log('[RENTAL DUCKS STORAGE][SYNC] FOUND NEW RENTAL DUCK', duckId);

                    const ducksWithHuntProperties = await rentalDucksServices.getDuckHuntProperties([duckId]);
                    await rentalDucksServices.saveDuckHuntProperties(ducksWithHuntProperties);
                }
            }
        } catch (err) {
            log('[ERROR][RENTAL DUCKS STORAGE][parseUpdates]', err);
        }
    };
}

const rentalDucksContractDataStorage = new RentalDucksContractDataStorage();

export default rentalDucksContractDataStorage;
