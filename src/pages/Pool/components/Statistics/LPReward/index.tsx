import { FC } from 'react';
import { Trans, useTranslation } from 'react-i18next';
import cn from 'classnames';

import Button from '$/components/common/Button';
import useEffectiveCallback from '$/hooks/useEffectiveCallback';
import arrow from '$/assets/sprite/arrow-circle-down.svg';
import check from '$/assets/sprite/circle-check.svg';
import Icon from '$/components/common/Icon';
import useAuth from '$/hooks/useAuth';

import st from './LPReward.module.css';

const LPReward: FC<{ disabled?: boolean; availableToClaim: number; alreadyClaimed: number; onClaim: () => void }> = ({
    disabled = false,
    availableToClaim = 0,
    alreadyClaimed = 0,
    onClaim,
}) => {
    const { t } = useTranslation();
    const { isAuth } = useAuth();

    const handleClaimButtonClick = useEffectiveCallback(() => {
        onClaim();
    });

    return (
        <div className={cn(st.container, 'pool-item-event', { [st.disabled]: disabled })}>
            <div className={st.title}>{t('pool.main.lp_reward.title')}</div>

            <div className={st.info}>
                <div className={st.infoItem}>
                    <div className={st.infoLabel}>
                        <Icon className={st.icon} item={arrow} />
                        {t('pool.main.lp_reward.claimed')}
                    </div>
                    <div className={st.infoValue}>${alreadyClaimed.toFixed(2)}</div>
                </div>

                <div className={st.infoItem}>
                    <div className={st.infoLabel}>
                        <Icon className={st.icon} item={check} />
                        {t('pool.main.lp_reward.available')}
                    </div>
                    <div className={cn(st.infoValue, st.available)}>${availableToClaim.toFixed(2)}</div>
                </div>
            </div>

            <div className={st.actionButton}>
                <Button className={st.button} fluid color="white" onClick={handleClaimButtonClick} disabled={!isAuth}>
                    <Trans i18nKey="pool.main.lp_reward.claim" />
                </Button>
            </div>
        </div>
    );
};

export default LPReward;
