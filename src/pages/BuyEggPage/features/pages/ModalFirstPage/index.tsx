import { useCallback, useState, useEffect, SyntheticEvent } from 'react';
import { Trans, useTranslation } from 'react-i18next';

import openAnotherWebsite from '$/browser/links';

import { useBuyWithCrypto } from '../../context';
import { BuyCryptoStepsEnum, BuyVariants } from '../../types';
import { useHandleConvert } from '../../hooks';
import BANK_CARD_LINK from '../../constants';
import Page from '../../components/Page';
import BuyVariantsDropdown from '../../components/BuyVariantsDropdown';
import ConverterView from '../../views/ConverterView';
import ExchangesListView from '../../views/ExchangesListView';
import getOptions from './config';
import st from './ModalFirstPage.module.scss';

const ModalFirstPage = (): JSX.Element => {
    const { t } = useTranslation();
    const { exchangeData, setCurrentStep, missingAmount } = useBuyWithCrypto();
    const { pending, handleConvert } = useHandleConvert();
    const [buyVariant, setBuyVariant] = useState<BuyVariants>(BuyVariants.CRYPTO);

    const handleDeposit = useCallback(() => setCurrentStep(BuyCryptoStepsEnum.DO_DEPOSIT), [setCurrentStep]);

    const handleVariantClick = useCallback(({ currentTarget: { name } }: SyntheticEvent<HTMLButtonElement>) => {
        setBuyVariant(name as BuyVariants);
    }, []);

    const title = (
        <div className={st.title}>
            <Trans i18nKey="buy_egg.modal.title" />
            &nbsp;
            <BuyVariantsDropdown current={buyVariant} onClick={handleVariantClick} options={getOptions(t)} />
        </div>
    );

    useEffect(() => {
        if (buyVariant === BuyVariants.BANK_CARD) {
            openAnotherWebsite(BANK_CARD_LINK);
        }
    }, [buyVariant]);

    return (
        <Page title={title}>
            {buyVariant === BuyVariants.CRYPTO && (
                <ConverterView
                    className={st.view}
                    exchangeData={exchangeData}
                    missingAmount={missingAmount}
                    onConvert={handleConvert}
                    onDeposit={handleDeposit}
                    pendingConvert={pending}
                />
            )}

            {buyVariant === BuyVariants.EXCHANGERS && <ExchangesListView className={st.view} />}
        </Page>
    );
};

export default ModalFirstPage;
