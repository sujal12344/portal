import { useTranslation } from 'react-i18next';
import DECIMALS from '$shared/domain/decimals';

import useSpiceAccountBalance from '$/hooks/hunt/useSpiceAccountBalance';

import st from './SpiceBalance.module.css';

const SpiceBalance = (): JSX.Element => {
    const { t } = useTranslation(['AdminPages', 'translations'], { nsMode: 'fallback' });
    const { data: balance = 0 } = useSpiceAccountBalance();

    return (
        <div className={st.root}>
            <span className={st.balance}>{t('header.balance')}</span>
            <img className={st.ico} src="/static/img/token/spice.svg" alt="spice" />
            <span className={st.title}>SPICE</span>
            <span>{(balance / DECIMALS.SPICE).toFixed(2)}</span>
        </div>
    );
};

export default SpiceBalance;
