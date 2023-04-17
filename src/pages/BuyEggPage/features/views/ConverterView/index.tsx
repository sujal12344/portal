import { Trans, useTranslation } from 'react-i18next';
import cn from 'classnames';

import Button from '$/components/common/Button';
import Text from '$/components/common/Text';

import BuyEggConverter from '../../entities/BuyEggConverter';
import { ExchangeData } from '../../types';
import st from './ConverterView.module.scss';

interface Props {
    exchangeData: ExchangeData;
    missingAmount: number;
    onConvert: () => void;
    onDeposit: () => void;
    className?: string;
    pendingConvert: boolean;
}

const ConverterView = ({
    exchangeData,
    missingAmount,
    onConvert,
    onDeposit,
    className,
    pendingConvert,
}: Props): JSX.Element => {
    const { t } = useTranslation();
    const { balance, cryptoCount, cryptoType, eggsCount } = exchangeData;

    const hasNotEnoughCrypto = balance > 0 && balance < cryptoCount;
    const hasNotCrypto = !balance && cryptoCount > 0;
    const cannotConvert = hasNotEnoughCrypto || hasNotCrypto;

    const notEnoughCryptoText = (
        <Trans
            i18nKey="buy_egg.steps.set_exchange_data.not_enough_crypto"
            components={{ yellow: <Text color="yellow" />, grayWhite: <Text color="grayWhite" /> }}
            values={{ cryptoType, missingAmount }}
        />
    );

    const noCryptoText = (
        <Trans
            i18nKey="buy_egg.steps.set_exchange_data.no_crypto"
            components={{ yellow: <Text color="yellow" />, grayWhite: <Text color="grayWhite" /> }}
            values={{ cryptoType, missingAmount }}
        />
    );

    return (
        <div className={className}>
            <BuyEggConverter className={st.converter} />

            {cannotConvert && (
                <>
                    <Text as="p" color="white" className={st.text} size="xl">
                        {hasNotCrypto && noCryptoText}

                        {hasNotEnoughCrypto && notEnoughCryptoText}
                    </Text>

                    <Button fluid size="big" className={st.button} onClick={onDeposit}>
                        {t('buy_egg.steps.set_exchange_data.buttons.deposit')}
                    </Button>
                </>
            )}

            <Button
                fluid
                size="big"
                disabled={!eggsCount || cannotConvert}
                className={cn(st.button, { [st.pending]: pendingConvert })}
                onClick={onConvert}
            >
                {t('buy_egg.steps.set_exchange_data.buttons.convert')}
            </Button>
        </div>
    );
};

export default ConverterView;
