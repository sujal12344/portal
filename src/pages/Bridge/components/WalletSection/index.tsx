import React from 'react';
import Button from '$/components/common/Button';
import { useTranslation } from 'react-i18next';
import WalletInput from '../WalletInput';
import st from './WalletSection.module.scss';

interface WalletSectionProps {
    from: {
        logo: string;
        address: string;
        name: string;
    };
    to: {
        logo: string;
        address: string;
        name: string;
    };
    isLoading: boolean;
    onSwitchWallets: () => void;
}

const WalletSection: React.FC<WalletSectionProps> = ({ from, to, isLoading, onSwitchWallets }) => {
    const { t } = useTranslation('BridgePage');

    return (
        <div className={st.wallets}>
            <div className={st.inputContainer}>
                <p>{t('from')}</p>
                <WalletInput logo={from.logo} value={from.address} />
            </div>
            <div className={st.switchButtonContainer}>
                <Button
                    onClick={onSwitchWallets}
                    shape="rounded"
                    disabled={isLoading}
                    className={`${st.switchButton} action-button-event`}
                >
                    ↕
                </Button>
            </div>
            <div className={st.inputContainer}>
                <p>{t('to')}</p>
                <WalletInput logo={to.logo} value={to.address} />
            </div>
        </div>
    );
};

export default WalletSection;
