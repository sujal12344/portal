import { FC, useEffect, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { useSelector } from 'react-redux';

import { FELINE_COLORS } from '$shared/constants';
import { ANIMAL_PREFIXES } from '$shared/enums';
import type { HatchingAnimalsParams } from '$shared/types/animals';

import HatchedAnimalCard from '$/components/Cards/HatchedAnimalCard';
import HatchingAnimalCard from '$/components/Cards/HatchingAnimalCard';
import OpenSwalWrapper from '$/components/common/SwalWrapper/SwalWrapper';
import { SwalType } from '$/components/common/SwalWrapper/interface';
import useOracleStaticValue from '$/hooks/oracle/useOracleStaticValue';
import useEffectiveCallback from '$/hooks/useEffectiveCallback';
import AnimalPreview from '$/pages/HatchAnimalPage/AnimalPreview';
import felinesService from '$/services/api/felines/instance';
import transactionService from '$/services/api/transaction';
import { authService } from '$/services/authentication';
import { showErrorMessage } from '$/services/utils';
import { authTypeSelector } from '$/store/selectors';

import usePageData from '../hooks/usePageData';
import st from './HatchingFeline.module.scss';

interface State {
    animalClaimedSwalOptions: null;
    progressElement: null;
    secondsRemaining: number;
}

interface Props {
    animal: HatchingAnimalsParams;
    updatePageData: () => void;
    lastBlock;
}

const HatchingFeline: FC<Props> = ({ animal, updatePageData, lastBlock }) => {
    const { t } = useTranslation();
    const authType = useSelector(authTypeSelector);
    const intervalPointer = useRef<number>();
    const { data: extraFee } = useOracleStaticValue('extraFee');
    const { refetchHatching } = usePageData();
    const [state, setState] = useState<State>({
        animalClaimedSwalOptions: null,
        progressElement: null,
        secondsRemaining: 0,
    });

    const claimTheAnimal = useEffectiveCallback(async () => {
        const { address, txId } = animal;

        try {
            const { waitForTransaction } = await transactionService.invokeAuthService(
                authService.finishBreedAnimalsHatching,
                authType,
                txId,
                extraFee,
                ANIMAL_PREFIXES.FELI,
                false,
            );
            OpenSwalWrapper(SwalType.ClaimLoader);
            await waitForTransaction();

            const felineData = await felinesService.getOneAnimal(address, txId);
            const felineImage = felinesService.getAnimalImageByData(felineData.assetId, felineData.name, [], []);
            updatePageData();

            if (felineData) {
                OpenSwalWrapper(SwalType.Simple, {
                    title: t('feline_incubator.hatching.success_message'),
                    html: (
                        <AnimalPreview
                            name={felineData.name}
                            assetId={felineData.assetId}
                            animalImg={felineImage}
                            color={FELINE_COLORS}
                        />
                    ),
                });
                refetchHatching();
            }
        } catch (e) {
            transactionService.handleException(e, ({ message }) => showErrorMessage(t, message, e));
        }
    });

    useEffect(() => {
        const getSecondsRemaining = () => {
            const currentTimestamp = Date.now();
            const timeDiff = Math.ceil((currentTimestamp - lastBlock.timestamp) / 1000);
            return (animal.finishHeight + 1 - lastBlock.height) * 60 - timeDiff;
        };

        intervalPointer.current = setInterval(
            () => {
                let secondsRemaining = getSecondsRemaining();
                secondsRemaining = secondsRemaining < 0 ? 0 : secondsRemaining;

                setState((oldState) => {
                    const secondsBecomeNull = oldState.secondsRemaining && !secondsRemaining;
                    if (secondsBecomeNull) {
                        updatePageData();
                    }

                    return {
                        ...oldState,
                        secondsRemaining,
                    };
                });
            },
            1000,
            true,
        );

        return () => clearInterval(intervalPointer.current);
    }, [lastBlock, animal, updatePageData]);

    const canBeClaimed = animal.finishHeight < lastBlock.height;

    if (!canBeClaimed) {
        return (
            <HatchingAnimalCard
                className={st.hatchedAnimal}
                imgClassName={st.hatchingContent}
                secondsRemaining={state.secondsRemaining}
                animalType="feline"
            />
        );
    }

    return (
        <HatchedAnimalCard
            className={st.hatchedAnimal}
            imgClassName={st.hatchedAnimalImg}
            onClick={claimTheAnimal}
            animalClaimedSwalOptions={state.animalClaimedSwalOptions}
            animalType="feline"
            animal={animal}
            updatePageData={updatePageData}
        />
    );
};
export default HatchingFeline;
