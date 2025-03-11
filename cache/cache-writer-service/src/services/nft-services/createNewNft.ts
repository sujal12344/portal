import { configService } from '../../../../cache-common/ConfigService';
import {
    getDuckColor,
    getDuckGeneration,
    getGenesTemplate,
    isAnimal,
    isDuck,
    isDuckling,
    isMutant,
    isTurtle,
} from '../../domain/ducks';
import { findDataEntryByKey, getNewOwnerOfAsset } from '../../domain/filters';
import { getChangedAsset, getNftType } from '../../domain/nfts';
import { getInvocation } from '../../domain/updates';
import ducksRepository from '../../repositories/ducks';
import nftsRepository from '../../repositories/nfts';
import turtlesRepository from '../../repositories/turtles';
import type { AssetStateUpdate, ParsedTransaction } from '../../types';
import DucksAchievementsProcessor from '../achievements/DucksAchievementsProcessor';
import DucklingsProcessor from '../ducklings/DucklingsProcessor';
import localCache from '../local-cache';
import getDucksParents from './getDucksParents';
import setDucklingsParentingRelations from './setDucklingsParentingRelations';
import setDucksParentingRelations from './setDucksParentingRelations';

import { getGenesMutantTemplate } from '../../domain/mutants';
import mutantsRepository from '../../repositories/mutants';
import { adaptAnimalRepository } from '../../utils/adaptAnimalRepository';
import calculateTurtleBasePower from '../../utils/calculateTurtleBasePower';
import MutantsAchievementsProcessor from '../achievements/MutantsAchievementsProcessor';
import TurtlesAchievementsProcessor from '../achievements/TurtleAchievementsProcessor';
import { sendMessage } from '../telegram';
import getAnimalsParents from './getAnimalsParents';
import setAnimalParentingRelations from './setAnimalParentingRelations';
import setMutantsParentingRelations from './setMutantsParentingRelations';
import { updateParentsAnimals } from './setOffsprigRelations';
import setTurtlesParentingRelations from './setTurtlesParentingRelations';
import { AnimalPrefixes } from '../../../../cache-common/types';
import { DuckProps } from '../../../../cache-common/models';

const DUCK_INCUBATOR_DAPP_ADDRESS = configService.getValue('DUCK_INCUBATOR_DAPP_ADDRESS');
const TURTLES_INCUBATOR_DAPP_ADDRESS = configService.getValue('TURTLES_INCUBATOR_DAPP_ADDRESS');
const DUCK_BREEDER_DAPP_ADDRESS = configService.getValue('DUCK_BREEDER_DAPP_ADDRESS');
const TURTLES_BREEDER_DAPP_ADDRESS = configService.getValue('TURTLES_BREEDER_DAPP_ADDRESS');
const BREEDING_BABY_DUCKS_DAPP_ADDRESS = configService.getValue('BREEDING_BABY_DUCKS_DAPP_ADDRESS');
const MUTANT_BREEDING_DAPP_ADDRESS = configService.getValue('MUTANT_BREEDING_DAPP_ADDRESS');

const ducksAchievementsProcessor = DucksAchievementsProcessor.getInstance();
const turtlesAchievementsProcessor = TurtlesAchievementsProcessor.getInstance();
const mutantsAchievementsProcessor = MutantsAchievementsProcessor.getInstance();
const ducklingsProcessor = DucklingsProcessor.getInstance();

const createNewNft = async (transaction: ParsedTransaction, assetStateUpdate: AssetStateUpdate) => {
    const { id: originTransactionId, height: issueHeight, timestamp: createdAt } = transaction;
    const { name, assetId, issuer, description } = getChangedAsset(assetStateUpdate);
    const type = getNftType(name, issuer);
    const owner =
        type === 'ACCESS'
            ? findDataEntryByKey(`accessItem_${assetId}_owner`, transaction.stateUpdates.dataEntries).value
            : getNewOwnerOfAsset(transaction.stateUpdates.balances, assetId);
    const ifInvokedBy = getInvocation(transaction.invokeMethod);

    localCache.saveNft(assetId, owner, name);

    await nftsRepository.upsertOne({
        assetId,
        issueHeight,
        issuer,
        name,
        type,
        createdAt,
        originTransactionId,
    });
    await nftsRepository.setOwner(assetId, owner);

    if (isDuck({ name })) {
        const { breederDappAddress, animal } = adaptAnimalRepository(type as AnimalPrefixes);
        const genesTemplate = getGenesTemplate(name);
        const color = getDuckColor(name);
        const generation = getDuckGeneration(name);
        const genotype = `${genesTemplate}-${generation}`;
        const animalResponse = await ducksRepository.getOneAnimal(assetId);
        let issueNumber: number;

        if (!animalResponse) {
            localCache.lastIssuedDuckNumber += 1;
            issueNumber = localCache.lastIssuedDuckNumber;
        } else {
            issueNumber = animalResponse.issueNumber;
        }
        const finishDuckHatching = ifInvokedBy(DUCK_INCUBATOR_DAPP_ADDRESS, DUCK_BREEDER_DAPP_ADDRESS)
            .methods(
                'finishDuckHatching',
                'finishDuckHatchingAdmin',
                'finishDuckHatchingItems',
                'generateDuck',
                'finishRebirth',
                'finishRebirthItem',
            )
            .get();
        const startHatchingTxId = finishDuckHatching?.args[0]?.toString();
        const grownFrom = finishDuckHatching
            ? (ducklingsProcessor.getAssetByGrowTx(startHatchingTxId) ??
              finishDuckHatching.payments.find(({ assetId }) => {
                  const name = localCache.getNftNameByAssetId(assetId);
                  if (name) {
                      return name.startsWith('BABY-');
                  }
                  return;
              })?.assetId ??
              '')
            : null;

        const parents =
            startHatchingTxId && grownFrom
                ? await getDucksParents(transaction, startHatchingTxId, grownFrom)
                : startHatchingTxId
                  ? await getAnimalsParents(transaction, startHatchingTxId, breederDappAddress, animal)
                  : [];

        const canBreed =
            generation !== 'J' &&
            !Number(
                transaction.stateUpdates.dataEntries.find((data) => data.key.endsWith(`${assetId}_children`))?.value,
            ); // 0 = can breed 1 = sterile

        const duckProps: { assetId: string } & Partial<DuckProps> = {
            assetId,
            color,
            genotype,
            generation,
            genesTemplate,
            issueNumber,
            grownFrom,
            canBreed,
        };

        console.log('NEW DUCK PROPS CREATED:', duckProps);

        await ducksRepository.upsertDuckProps(duckProps);
        await setDucksParentingRelations(parents, assetId);

        await ducksAchievementsProcessor
            .processNewAnimal({
                assetId,
                color,
                name,
                generation,
                genesTemplate,
                issuer,
                issueHeight,
                issueNumber,
                createdAt,
                grownFrom,
                parents,
            })
            .catch((error) => {
                sendMessage({
                    text: `Error processing new duck ${assetId}: ${error.message}. ENV: ${process.env.NODE_ENV}`,
                });
            });
    }
    if (isTurtle({ name })) {
        const genesTemplate = getGenesTemplate(name);
        const color = getDuckColor(name);
        const generation = getDuckGeneration(name);
        const genotype = `${genesTemplate}-${generation}`;
        const animalResponse = await turtlesRepository.getOneAnimal(assetId);
        let issueNumber: number;
        if (!animalResponse) {
            localCache.lastIssuedTurtleNumber += 1;
            issueNumber = localCache.lastIssuedTurtleNumber;
        } else {
            issueNumber = animalResponse.issueNumber;
        }
        const finishDuckHatching = ifInvokedBy(TURTLES_INCUBATOR_DAPP_ADDRESS, TURTLES_BREEDER_DAPP_ADDRESS)
            .methods('finishTRTLHatching', 'finishRebirth', 'fixedGene', 'freeGene', 'finishRebirthItem')
            .get();
        const startHatchingTxId = finishDuckHatching?.args[0]?.toString();

        const parents = startHatchingTxId
            ? await getAnimalsParents(transaction, startHatchingTxId, TURTLES_BREEDER_DAPP_ADDRESS, AnimalPrefixes.TRTL)
            : [];

        const canBreed =
            generation !== 'J' &&
            !Number(
                transaction.stateUpdates.dataEntries.find((data) => data.key.endsWith(`${assetId}_children`))?.value,
            );

        const basePower = calculateTurtleBasePower(genotype);

        console.log('NEW TURTLE PROPS CREATED:', {
            assetId,
            color,
            genotype,
            generation,
            genesTemplate,
            issueNumber,
            canBreed,
        });

        await turtlesRepository.upsertTurtleProps({
            assetId,
            color,
            genotype,
            generation,
            genesTemplate,
            issueNumber,
            basePower,
            canBreed,
        });
        await setTurtlesParentingRelations(parents, assetId);

        await turtlesAchievementsProcessor.processNewAnimal({
            assetId,
            color,
            name,
            generation,
            genesTemplate,
            issuer,
            issueHeight,
            issueNumber,
            createdAt,
            parents,
        });

        localCache.lastIssuedTurtleNumber = issueNumber;
    }

    if (isDuckling({ name })) {
        const finishDuckBreeding = ifInvokedBy(BREEDING_BABY_DUCKS_DAPP_ADDRESS).methods('issueDuckling').get();
        const parents = finishDuckBreeding
            ? transaction.invokeMethod.payments.map(({ assetId }) => assetId).filter(localCache.isKnownNft)
            : [];
        await setDucklingsParentingRelations(
            parents.map((assetId) => ({ assetId, name: localCache.getNftNameByAssetId(assetId) })),
            assetId,
        );
    }
    if (isMutant({ name })) {
        const genesTemplate = getGenesMutantTemplate(description);
        const color = getDuckColor(description);
        const generation = getDuckGeneration(description);
        const genotype = `${genesTemplate}-${generation}`;
        const issueNumber = (await mutantsRepository.getLastIssuedNumber()) + 1;
        const finishMutantHatching = ifInvokedBy(MUTANT_BREEDING_DAPP_ADDRESS).methods('finishMutantHatching').get();
        const startHatchingTxId = finishMutantHatching?.args[0]?.toString();
        const parents = startHatchingTxId
            ? await getAnimalsParents(transaction, startHatchingTxId, TURTLES_BREEDER_DAPP_ADDRESS, AnimalPrefixes.MTNT)
            : [];

        await mutantsRepository.upsertMutantProps({
            assetId,
            color,
            genotype,
            generation,
            genesTemplate,
            issueNumber,
            description,
        });

        await mutantsAchievementsProcessor.processNewAnimal({
            assetId,
            color,
            name,
            generation,
            genesTemplate,
            issuer,
            issueHeight,
            issueNumber,
            createdAt,
            parents,
        });

        await setMutantsParentingRelations(parents, assetId);
        await updateParentsAnimals(assetId, parents);
        localCache.lastIssuedMutantNumber = issueNumber;
    }

    if (isAnimal({ name })) {
        const genesTemplate = getGenesTemplate(name);
        const color = getDuckColor(name);
        const generation = getDuckGeneration(name);
        const genotype = `${genesTemplate}-${generation}`;
        const { breederDappAddress, incubatorDappAddress, repository, animal, achievementsProcessor } =
            adaptAnimalRepository(type as AnimalPrefixes);
        const animalResponse = 'getOneAnimal' in repository && (await repository.getOneAnimal(assetId));
        let issueNumber: number;

        if (!animalResponse) {
            if (animal === 'CANI') {
                localCache.lastIssuedCanineNumber += 1;
                issueNumber = localCache.lastIssuedCanineNumber;
            }
            if (animal === 'FELI') {
                localCache.lastIssuedFelineNumber += 1;
                issueNumber = localCache.lastIssuedFelineNumber;
            }
            if (animal === 'EAGL') {
                localCache.lastIssuedEagleNumber += 1;
                issueNumber = localCache.lastIssuedEagleNumber;
            }
        } else {
            issueNumber = animalResponse.issueNumber;
        }

        const finishAnimalHatching = ifInvokedBy(incubatorDappAddress, breederDappAddress)
            .methods('finishHatching', 'finishRebirth', 'fixedGene', 'freeGene', 'finishRebirthItem')
            .get();

        const startHatchingTxId = finishAnimalHatching?.args[0]?.toString();

        const parents = startHatchingTxId
            ? await getAnimalsParents(transaction, startHatchingTxId, breederDappAddress, animal)
            : [];

        const canBreed =
            generation !== 'J' &&
            !Number(
                transaction.stateUpdates.dataEntries.find((data) => data.key.endsWith(`${assetId}_children`))?.value,
            );

        console.log('NEW ANIMAL PROPS CREATED:', {
            assetId,
            color,
            genotype,
            generation,
            genesTemplate,
            issueNumber,
            canBreed,
        });

        if ('upsertProps' in repository) {
            await repository.upsertProps({
                assetId,
                color,
                genotype,
                generation,
                genesTemplate,
                issueNumber,
                canBreed,
            });
        }

        await achievementsProcessor.processNewAnimal({
            assetId,
            color,
            name,
            generation,
            genesTemplate,
            issuer,
            issueHeight,
            issueNumber,
            createdAt,
            parents,
        });

        await setAnimalParentingRelations(parents, assetId, repository);
    }
};

export default createNewNft;
