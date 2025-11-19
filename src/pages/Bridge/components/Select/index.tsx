import { useState, useEffect, useRef } from 'react';
import { ETHEREUM_ASSETS } from '$shared/constants';
import { getEnv } from '$shared/utils';
import st from './Select.module.scss';
import { PRD_ONLY_ETH_ASSETS } from '$shared/constants/assets';
import { TOKEN_INFO } from '$shared/services/prices-and-balance/CommonPrices&BalanceService';
import { useTranslation } from 'react-i18next';
import { fixFloat } from '$/utils/formatNumber';

interface Props {
    setToken: (token: string) => void;
    token: string;
    setAmountInput: (amount: string) => void;
    limit: number;
}

const arrowDown = '/svg/arrow.svg';
const Select = ({ setToken, token, setAmountInput, limit }: Props) => {
    const { t } = useTranslation('BridgePage');
    const env = getEnv().toUpperCase();
    const assets = Object.entries(ETHEREUM_ASSETS[env]).filter(([token]) => {
        if (env === 'PRODUCTION') {
            return PRD_ONLY_ETH_ASSETS.includes(token);
        }
        return true;
    });
    const [selected, setSelected] = useState<string>(assets[0][0]);
    const [isOpen, setIsOpen] = useState(false);
    const containerRef = useRef<HTMLDivElement>(null);

    const handleSelect = (token: string) => {
        setSelected(token);
        setToken(token);
        setIsOpen(false);
        setAmountInput('0');
    };

    useEffect(() => {
        const handleClickOutside = (event: MouseEvent) => {
            if (containerRef.current && !containerRef.current.contains(event.target as Node)) {
                setIsOpen(false);
            }
        };
        if (token) {
            setSelected(token);
        }

        document.addEventListener('mousedown', handleClickOutside);
        return () => {
            document.removeEventListener('mousedown', handleClickOutside);
        };
    }, [token]);

    return (
        <div className={st.selectContainer} ref={containerRef}>
            <button className={`${st.selectButton} action-button-event`} onClick={() => setIsOpen(!isOpen)}>
                <div className={st.selectedContent}>
                    <img src={TOKEN_INFO[selected].cover} alt={selected} className={st.logo} />
                    <span>{selected}</span>
                    <img src={arrowDown} alt="arrow" />
                </div>
                <span className={st.balanceText}>
                    {t('balance')}: {fixFloat(limit, { maxDecimals: 8 })}
                </span>
            </button>

            {isOpen && (
                <div className={`${st.dropdown} card-container-event dropdown-event`}>
                    {assets
                        .sort((a, b) => a[0].localeCompare(b[0]))
                        .map(([token, address]) => {
                            if (!address && token !== 'UNIT0') return null;
                            if (env === 'PRODUCTION' && !PRD_ONLY_ETH_ASSETS.includes(token)) return null;
                            return (
                                <div
                                    key={token}
                                    className={`${st.dropdownItem} input-field-event`}
                                    onClick={() => handleSelect(token)}
                                >
                                    <img src={TOKEN_INFO[token].cover} alt={token} className={st.logo} />
                                    <span>{token}</span>
                                </div>
                            );
                        })}
                </div>
            )}
        </div>
    );
};

export default Select;
