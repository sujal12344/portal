import { Fragment } from 'react/jsx-runtime';
import BridgeTimerEstimation from '../BridgeTimerEstimation';
import st from './ProcessProggress.module.scss';
import cn from 'classnames';
import { uuidV4 } from 'web3-utils';
import { useTranslation } from 'react-i18next';

type Props = {
    currentTxBlockData: { currentBlock: number; withdrawBlock: number } | undefined;
    currentProcess: number;
    processAmount: number;
};
const ProcessProgress = ({ currentTxBlockData, currentProcess, processAmount }: Props): JSX.Element => {
    const { t } = useTranslation('BridgePage');
    let amountProcess: number[] | null = null;

    switch (processAmount) {
        case 2:
            amountProcess = [1, 4];
            break;
        case 3:
            amountProcess = [1, 3, 4];
            break;
        case 4:
            amountProcess = [1, 2, 3, 4];
            break;
        default:
            amountProcess = [];
            break;
    }

    return (
        <div className={st.mainContainer}>
            <div className={st.subContainer}>
                <span>{t('swap_button.current_progress')}</span>
                <div className={st.progressContainer}>
                    {amountProcess?.map((item, ind) => (
                        <Fragment key={uuidV4()}>
                            {ind > 0 && (
                                <div
                                    className={cn(st.dootContainer, {
                                        [st.dootAnimation]: currentProcess === item,
                                        [st.completedProcessDoot]: currentProcess > item,
                                    })}
                                >
                                    <span>.</span>
                                    <span>.</span>
                                    <span>.</span>
                                </div>
                            )}
                            <span
                                className={cn(st.progressStatus, {
                                    [st.currentProcess]: currentProcess === item,
                                    [st.completedProcess]: currentProcess > item,
                                    [st.pendingProcess]: currentProcess < item,
                                })}
                            >
                                {ind + 1}
                            </span>
                        </Fragment>
                    ))}
                </div>
            </div>
            {currentTxBlockData && (
                <div>
                    <BridgeTimerEstimation currentTxBlockData={currentTxBlockData} />
                </div>
            )}
        </div>
    );
};

export default ProcessProgress;
