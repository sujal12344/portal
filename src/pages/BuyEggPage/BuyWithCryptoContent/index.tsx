import { VFC } from 'react';

import { BuyWithCryptoProvider, ProviderProps } from '../features/context';
import useBuyWithCrypto from '../features/context/hooks';
import DuckHuntSuccessPage from '../features/pages/DuckHuntSuccessPage';
import { BuyCryptoStepsEnum } from '../features/types';
import ExchangesListView from '../features/views/ExchangesListView';
import et from '../features/views/ExchangesListView/ExchangesListView.module.scss';
import st from './BuyWithCryptoContent.module.scss';

interface Props {
    isHuntDuck?: boolean;
}

const BuyWithCryptoContent = ({ isHuntDuck }: Props) => {
    const { currentStep } = useBuyWithCrypto();

    return (
        <div className={st.container}>
            {currentStep === BuyCryptoStepsEnum.SET_EXCHANGE_DATA && <ExchangesListView className={et.list} />}

            {currentStep === BuyCryptoStepsEnum.SUCCESS && isHuntDuck && <DuckHuntSuccessPage />}
        </div>
    );
};

const Wrapper: VFC<{ props: Props; providerProps?: ProviderProps }> = ({ props, providerProps = {} }) => (
    <BuyWithCryptoProvider key={JSON.stringify(providerProps)} {...providerProps}>
        <BuyWithCryptoContent {...props} />
    </BuyWithCryptoProvider>
);

export default Wrapper;
