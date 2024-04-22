import { Dispatch, SetStateAction, useCallback, VFC } from 'react';
import { useHistory } from 'react-router-dom';
import { useSetRecoilState } from 'recoil';

import { useActiveDepositsList } from '$/hooks/deposits/useDepositsList';
import { ROUTES } from '$/constants';
import { IPaymentLog } from '$/services/api/buy-eggs/types';

// import SetExchangeDataPage from '../features/pages/SetExchangeDataPage';
import SuccessPage from '../features/pages/SuccessPage';
import DuckHuntSuccessPage from '../features/pages/DuckHuntSuccessPage';
import { BuyCryptoStepsEnum } from '../features/types';
import { BuyWithCryptoProvider, ProviderProps } from '../features/context';
import useBuyWithCrypto from '../features/context/hooks';
import DoDepositPage from '../features/pages/DoDepositPage';
import ExpectationPage from '../features/pages/ExpectationPage';
import ReceivedPage from '../features/pages/ReceivedPage';
import getDepositTabId from '../utils';
import cryptoTabInitialValueAtom from '../state';
import ExchangesListView from '../features/views/ExchangesListView';
import et from '../features/views/ExchangesListView/ExchangesListView.module.scss';
import st from './BuyWithCryptoContent.module.scss';

interface Props {
    setActiveId: Dispatch<SetStateAction<string>>;
    turnOffRouting?: boolean;
    isHuntDuck?: boolean;
}

const BuyWithCryptoContent = ({ turnOffRouting, setActiveId, isHuntDuck }: Props) => {
    const history = useHistory();
    const { currentStep, depositTimeStart, exchangeData } = useBuyWithCrypto();
    const { data: deposits = [] } = useActiveDepositsList();
    const setInitialValue = useSetRecoilState(cryptoTabInitialValueAtom);

    const handleInactivateDeposit = useCallback(() => {
        if (deposits.length <= 1) {
            if (!turnOffRouting) {
                history.replace(ROUTES.BUY_EGG);
            }

            setActiveId(ROUTES.BUY_EGG);
        } else {
            const inactivatedDepositIndex = deposits.findIndex(({ timeStart }) => timeStart === depositTimeStart);
            const newIndex =
                inactivatedDepositIndex === 0 ? inactivatedDepositIndex + 1 : Math.max(inactivatedDepositIndex - 1, 0);

            const tabId = getDepositTabId(deposits[newIndex].timeStart);
            if (!turnOffRouting) {
                history.replace(tabId);
            }

            setActiveId(() => tabId);
        }
    }, [depositTimeStart, deposits, history, setActiveId, turnOffRouting]);

    const handleBuy = useCallback(() => {
        if (!turnOffRouting) {
            history.replace(ROUTES.BUY_EGG);
        }

        setActiveId(ROUTES.BUY_EGG);
        setInitialValue({
            initialExchangeData: {
                eggsCount: 0,
                cryptoCount: 0,
                cryptoType: exchangeData.cryptoType,
                balance: 0,
            },
        });
    }, [exchangeData.cryptoType, history, setActiveId, setInitialValue, turnOffRouting]);

    const handleAcceptTransfer = useCallback(
        (newDeposits: IPaymentLog[] = []) => {
            const theNewest = newDeposits[0];

            setTimeout(() => {
                if (theNewest) {
                    const tabId = getDepositTabId(theNewest.timeStart);

                    if (!turnOffRouting) {
                        history.replace(tabId);
                    }

                    setActiveId(() => tabId);
                }
            }, 500);
        },
        [history, setActiveId, turnOffRouting],
    );

    return (
        <div className={st.container}>
            {currentStep === BuyCryptoStepsEnum.SET_EXCHANGE_DATA && <ExchangesListView className={et.list} />}

            {currentStep === BuyCryptoStepsEnum.SUCCESS && !isHuntDuck && <SuccessPage />}

            {currentStep === BuyCryptoStepsEnum.SUCCESS && isHuntDuck && <DuckHuntSuccessPage />}

            {currentStep === BuyCryptoStepsEnum.DO_DEPOSIT && <DoDepositPage onAcceptTransfer={handleAcceptTransfer} />}

            {currentStep === BuyCryptoStepsEnum.EXPECTATION && (
                <ExpectationPage onInactivate={handleInactivateDeposit} />
            )}

            {currentStep === BuyCryptoStepsEnum.RECEIVED && (
                <ReceivedPage onBuy={handleBuy} onFinish={handleInactivateDeposit} />
            )}
        </div>
    );
};

const Wrapper: VFC<{ props: Props; providerProps?: ProviderProps }> = ({ props, providerProps = {} }) => (
    <BuyWithCryptoProvider key={JSON.stringify(providerProps)} {...providerProps}>
        <BuyWithCryptoContent {...props} />
    </BuyWithCryptoProvider>
);

export default Wrapper;
