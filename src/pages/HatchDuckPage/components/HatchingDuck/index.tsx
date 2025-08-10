import { FC, useEffect, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { useSelector } from 'react-redux';

import type { HatchingDuckParamsNew } from '$shared/types';

import { HatchedCard, HatchingCard } from '$/components/Cards';
import openSwalWrapper from '$/components/common/SwalWrapper/SwalWrapper';
import { SwalType } from '$/components/common/SwalWrapper/interface';
import useOracleStaticValue from '$/hooks/oracle/useOracleStaticValue';
import useEffectiveCallback from '$/hooks/useEffectiveCallback';
import ducksService from '$/services/api/ducks';
import transactionService from '$/services/api/transaction';
import { authService } from '$/services/authentication';
import { showErrorMessage } from '$/services/utils';
import { authTypeSelector } from '$/store/selectors';

import DuckPreview from '../DuckPreview/DuckPreview';
import st from './HatchingDuck.module.scss';

interface State {
    duckClaimedSwalOptions: null;
    progressElement: null;
    secondsRemaining: number;
}

interface Props {
    duck: HatchingDuckParamsNew;
    updatePageData: () => void;
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    lastBlock: any;
}

const HatchingDuck: FC<Props> = ({ duck, updatePageData, lastBlock }) => {
    const { t } = useTranslation(['HatchPage', 'translations'], { nsMode: 'fallback' });
    const authType = useSelector(authTypeSelector);
    const intervalPointer = useRef<number>();
    const { data: extraFee } = useOracleStaticValue('extraFee');
    const [state, setState] = useState<State>({
        duckClaimedSwalOptions: null,
        progressElement: null,
        secondsRemaining: 0,
    });

    const claimTheDuck = useEffectiveCallback(async () => {
        const { address, txId } = duck;

        try {
            const { waitForTransaction } = await transactionService.invokeAuthService(
                authService.finishHatching,
                authType,
                txId,
                extraFee,
            );
            openSwalWrapper(SwalType.ClaimLoader);
            await waitForTransaction();

            const duckData = await ducksService.getOneDuck(address, txId);
            const duckImage = await ducksService.getAnimalImageByData(duckData.assetId, duckData.name, [], []);
            updatePageData();

            if (duckData) {
                openSwalWrapper(SwalType.Simple, {
                    title: t('incubator.hatching.success_message', { animalType: t('animals.duck') }),
                    html: <DuckPreview name={duckData.name} assetId={duckData.assetId} duckImg={duckImage} />,
                });
            }
        } catch (e) {
            transactionService.handleException(e, ({ message }) => showErrorMessage(t, message, e));
        }
    });

    useEffect(() => {
        const getSecondsRemaining = () => {
            const currentTimestamp = Date.now();
            const timeDiff = Math.ceil((currentTimestamp - lastBlock.timestamp) / 1000);
            return (duck.finishHeight + 1 - lastBlock.height) * 60 - timeDiff;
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
    }, [lastBlock, duck, updatePageData]);

    const canBeClaimed = duck.finishHeight < lastBlock.height;

    if (!canBeClaimed) {
        return (
            <HatchingCard
                className={st.hatchedDuck}
                imgClassName={st.hatchingContent}
                secondsRemaining={state.secondsRemaining}
            />
        );
    }

    return (
        <HatchedCard
            className={st.hatchedDuck}
            imgClassName={st.hatchedDuckImg}
            onClick={claimTheDuck}
            duckClaimedSwalOptions={state.duckClaimedSwalOptions}
        />
    );
};

export default HatchingDuck;
