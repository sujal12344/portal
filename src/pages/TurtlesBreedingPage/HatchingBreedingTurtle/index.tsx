import { FC, useEffect, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { useSelector } from 'react-redux';

import type { HatchingTurtlesParams, ILastBlockHeader } from '$shared/types';

import { authService } from '$/services/authentication';
import turtlesService from '$/services/api/turtles';
import transactionService from '$/services/api/transaction';
import { showErrorMessage, showSuccessMessage } from '$/services/utils';
import { authTypeSelector } from '$/store/selectors';
import { SwalType } from '$/components/common/SwalWrapper/interface';
import OpenSwalWrapper from '$/components/common/SwalWrapper/SwalWrapper';
import { HatchedTurtleCard, HatchingTurtleCard } from '$/components/Cards';
import useEffectiveCallback from '$/hooks/useEffectiveCallback';
import useOracleStaticValue from '$/hooks/oracle/useOracleStaticValue';
import TurtlePreview from '$/pages/HatchTurtlePage/TurtlePreview';

import st from './HatchingTurtle.module.scss';

interface State {
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    turtleClaimedSwalOptions: any;
    progressElement: null;
    secondsRemaining: number;
}

interface Props {
    turtle: HatchingTurtlesParams;
    updatePageData: () => void;
    lastBlock: ILastBlockHeader;
}

const HatchingBreedingTurtle: FC<Props> = ({ turtle, updatePageData, lastBlock }) => {
    const { t } = useTranslation();
    const authType = useSelector(authTypeSelector);
    const intervalPointer = useRef<number>();
    const { data: extraFee } = useOracleStaticValue('extraFee');
    const [state, setState] = useState<State>({
        turtleClaimedSwalOptions: null,
        progressElement: null,
        secondsRemaining: 0,
    });

    const claimTheTurtle = useEffectiveCallback(async () => {
        const { address, txId } = turtle;

        try {
            const { waitForTransaction } = await transactionService.invokeAuthService(
                authService.finishBreedTurtleHatching,
                authType,
                txId,
                extraFee,
            );
            OpenSwalWrapper(SwalType.ClaimLoader);
            await waitForTransaction();

            const turtleData = await turtlesService.getOneBreedingTurtle(address, txId);
            const turtleImage = await turtlesService.getTurtleImageByAssetId(turtleData.assetId);
            updatePageData();
            showSuccessMessage(t, 'Bred successfully!');

            if (turtleData) {
                OpenSwalWrapper(SwalType.Simple, {
                    title: t('turtle_incubator.hatching.success_message'),
                    content: (
                        <TurtlePreview name={turtleData.name} assetId={turtleData.assetId} turtleImg={turtleImage} />
                    ),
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
            return (turtle.finishHeight + 1 - lastBlock.height) * 60 - timeDiff;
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
    }, [lastBlock, turtle, updatePageData]);

    const canBeClaimed = turtle.finishHeight < lastBlock.height;

    if (!canBeClaimed) {
        return (
            <HatchingTurtleCard
                className={st.hatchedTurtle}
                imgClassName={st.hatchingContent}
                secondsRemaining={state.secondsRemaining}
            />
        );
    }

    return (
        <HatchedTurtleCard
            className={st.hatchedTurtle}
            imgClassName={st.hatchedTurtleImg}
            onClick={claimTheTurtle}
            turtleClaimedSwalOptions={state.turtleClaimedSwalOptions}
        />
    );
};

export default HatchingBreedingTurtle;
