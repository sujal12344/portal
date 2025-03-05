import { configService } from '../../../../cache-common/ConfigService';
import { getNumberValue } from '../../domain/converters';
import { checkScriptInvocation } from '../../domain/updates';
import caninesRepository from '../../repositories/canine';
import ducksRepository from '../../repositories/ducks';
import eaglesRepository from '../../repositories/eagles';
import felinesRepository from '../../repositories/feline';
import mutantsRepository from '../../repositories/mutants';
import turtlesRepository from '../../repositories/turtles';
import { ParsedTransaction } from '../../types';

const DUCK_FARMING_DAPP_ADDRESS = configService.getValue('DUCK_FARMING_DAPP_ADDRESS');
const VEGG_FARMING_DAPP_ADDRESS = configService.getValue('VEGG_FARMING_DAPP_ADDRESS');
const TURTLES_FARMING_DAPP_ADDRESS = configService.getValue('TURTLES_FARMING_DAPP_ADDRESS');
const CANINES_FARMING_DAPP_ADDRESS = configService.getValue('CANINES_FARMING_DAPP_ADDRESS');
const FELINES_FARMING_DAPP_ADDRESS = configService.getValue('FELINES_FARMING_DAPP_ADDRESS');
const EAGLES_FARMING_DAPP_ADDRESS = configService.getValue('EAGLES_FARMING_DAPP_ADDRESS');
const MUTANT_FARMING_DAPP_ADDRESS = configService.getValue('MUTANT_FARMING_DAPP_ADDRESS');
const DUCK_HOUSE_DAPP_ADDRESS = configService.getValue('DUCK_HOUSE_DAPP_ADDRESS');
const MEGA_DUCK_HOUSE_DAPP_ADDRESS = configService.getValue('MEGA_DUCK_HOUSE_DAPP_ADDRESS');
const XMAS_STBLE_DAPP_ADDRESS = configService.getValue('XMAS_STBLE_DAPP_ADDRESS');

const animalFarmingDappMap = {
    [DUCK_FARMING_DAPP_ADDRESS]: ducksRepository,
    [DUCK_HOUSE_DAPP_ADDRESS]: ducksRepository,
    [MEGA_DUCK_HOUSE_DAPP_ADDRESS]: ducksRepository,
    [XMAS_STBLE_DAPP_ADDRESS]: ducksRepository,
    [TURTLES_FARMING_DAPP_ADDRESS]: turtlesRepository,
    [MUTANT_FARMING_DAPP_ADDRESS]: mutantsRepository,
    [CANINES_FARMING_DAPP_ADDRESS]: caninesRepository,
    [FELINES_FARMING_DAPP_ADDRESS]: felinesRepository,
    [EAGLES_FARMING_DAPP_ADDRESS]: eaglesRepository,
};

const processNftsClaim = async (transactions: ParsedTransaction[]) => {
    for (const transaction of transactions) {
        const { invokeMethod, nftsTransfers } = transaction;

        if (!invokeMethod) {
            continue;
        }

        const hasInvocationOf = checkScriptInvocation(invokeMethod);

        const animalInvoked = Object.entries(animalFarmingDappMap).find(([dapp]) =>
            hasInvocationOf(dapp).methods('claimReward', 'claimDuckRewards'),
        );

        if (animalInvoked) {
            const animalRepository = animalInvoked[1];
            const assetId = transaction.invokeMethod.args[0];
            if (animalRepository && 'addFarmingPower' in animalRepository) {
                const farmingPower = transaction.stateUpdates.dataEntries.find((entry) =>
                    new RegExp(`address_.*_asset_${assetId}_farmingPower`).test(entry.key),
                );
                if (farmingPower) {
                    return animalRepository.addFarmingPower(assetId as string, getNumberValue(farmingPower));
                }
            }
        }

        if (hasInvocationOf(VEGG_FARMING_DAPP_ADDRESS).methods('claimReward')) {
            for (const assetId of nftsTransfers.toAddress(VEGG_FARMING_DAPP_ADDRESS)) {
                const farmingPower = transaction.stateUpdates.dataEntries.find((entry) =>
                    new RegExp(`address_.*_asset_${assetId}_farmingPower`).test(entry.key),
                );

                if (farmingPower) {
                    return ducksRepository.addVeggFarmingPower(assetId, getNumberValue(farmingPower));
                }
            }
        }
    }
};

export default processNftsClaim;
