/*eslint-disable*/
import { HatchingAnimalsParams, AnimalColorsProps } from '$shared/types/animals';
import { ANIMAL_PREFIXES } from '$shared/enums';
import openSwalWrapper from '$/components/common/SwalWrapper/SwalWrapper';
import { SwalType } from '$/components/common/SwalWrapper/interface';
import AnimalPreview from '$/pages/HatchAnimalPage/AnimalPreview';
import ducksService from '$/services/api/ducks';
import turtlesService from '$/services/api/turtles';
import caninesService from '$/services/api/canines';
import felinesService from '$/services/api/felines';
import eaglesService from '$/services/api/eagles';
import styles from './claimAllAnimals.module.scss';
import { Trans } from 'react-i18next';
import { singularize } from '$shared/utils';

const animalServiceMap = {
    ducks: ducksService,
    turtles: turtlesService,
    canines: caninesService,
    felines: felinesService,
    eagles: eaglesService,
};

type ClaimAllAnimalsParams = {
    animals: HatchingAnimalsParams[];
    lastBlockHeight: number;
    authType: any;
    extraFee: number;
    animalName: string;
    animalPrefix: ANIMAL_PREFIXES;
    animalProps: AnimalColorsProps;
    setClaimedNftsIds: React.Dispatch<React.SetStateAction<string[]>>;
    t: (key: string, options?: any) => string;
};

export const claimAllAnimals = async ({
    animals,
    lastBlockHeight,
    authType,
    extraFee,
    animalName,
    animalPrefix,
    animalProps,
    setClaimedNftsIds,
    t,
}: Omit<ClaimAllAnimalsParams, 'animalService'>) => {
    const ready = animals.filter((a) => lastBlockHeight >= a.finishHeight);
    if (ready.length === 0) return;

    const txIds = ready.map((a) => a.txId);

    await import('$/services/authentication').then(({ authService }) =>
        authService.finishBatchBreedAnimalsHatching(authType, txIds, extraFee, animalPrefix),
    );

    const animalService = animalServiceMap[animalName];

    if (!animalService) {
        throw new Error(`No animal service found for: ${animalName}`);
    }

    openSwalWrapper(SwalType.ClaimLoader);

    const settledResults = await Promise.allSettled(ready.map((a) => animalService.getOneAnimal(a.address, a.txId)));

    const fulfilled = settledResults.filter((r) => r.status === 'fulfilled') as PromiseFulfilledResult<any>[];

    const rejected = settledResults.filter((r): r is PromiseRejectedResult => r.status === 'rejected');

    if (rejected.length) {
        console.warn(
            'Some claims failed:',
            rejected.map((r) => r.reason),
        );
    }

    const claimedData = fulfilled.map((r) => r.value);

    openSwalWrapper(SwalType.Simple, {
        title: t(`claim.batch_claim_success_title`, {
            animalType: t(`animals.${animalName}`, { ns: 'translations' }).toLowerCase(),
        }),
        html: (
            <div
                className="grid-container"
                style={{
                    width: claimedData.length === 2 ? '70%' : '100%',
                    display: 'grid',
                    gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))',
                    gap: 10,
                    placeItems: 'center',
                    margin: '0px auto',
                }}
            >
                {claimedData.map((d) => {
                    const img = animalService.getAnimalImageByData(d.assetId, d.name, [], []);
                    return (
                        <AnimalPreview
                            key={d.assetId}
                            name={d.name}
                            assetId={d.assetId}
                            animalImg={img}
                            color={animalProps.colors}
                            forBatch
                        />
                    );
                })}
            </div>
        ),
        customClass: {
            popup: styles['wide-swal'],
        },
    });

    setClaimedNftsIds((prev) => {
        if (!Array.isArray(prev)) {
            return claimedData.map((d) => d.assetId);
        }
        return [...prev, ...claimedData.map((d) => d.assetId)];
    });
};
