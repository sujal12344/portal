import cn from 'classnames';
import { FC } from 'react';
import { Trans, useTranslation } from 'react-i18next';

import Button from '$/components/common/Button';
import Icon from '$/components/common/Icon';
import useAuth from '$/hooks/useAuth';
import useEffectiveCallback from '$/hooks/useEffectiveCallback';

import st from './LPReward.module.css';
import Tooltip from '$/components/common/Tooltip';

const arrow = '/img/assets/sprite/arrow-circle-down.svg';
const check = '/img/assets/sprite/circle-check.svg';

type Props = {
    disabled?: boolean;
    availableToClaim: number;
    alreadyClaimed: number;
    onClaim: () => void;
    availableToClaimByAsset: Array<{ assetKey: string; value: number }>;
    alreadyClaimedByAsset: Array<{ assetKey: string; value: number }>;
};

const LPReward: FC<Props> = ({
    disabled = false,
    availableToClaim = 0,
    alreadyClaimed = 0,
    alreadyClaimedByAsset,
    availableToClaimByAsset,
    onClaim,
}) => {
    const { t } = useTranslation('PoolPage');
    const { isAuth } = useAuth();

    const handleClaimButtonClick = useEffectiveCallback(() => {
        onClaim();
    });

    return (
        <div className={cn(st.container, 'pool-item-event', { [st.disabled]: disabled })}>
            <div className={st.title}>{t('main.lp_reward.title')}</div>

            <div className={st.info}>
                <Tooltip
                    position="top"
                    target={
                        <div className={st.infoItem}>
                            <div className={`${st.infoLabel} xmas-color-white`}>
                                <Icon className={st.icon} item={arrow} />
                                {t('main.lp_reward.claimed')}
                            </div>
                            <div className={st.infoValue}>${alreadyClaimed.toFixed(2)}</div>
                        </div>
                    }
                >
                    <div className={st.column}>
                        {alreadyClaimedByAsset.map((item) => (
                            <span key={`claimed-${item.assetKey}`}>
                                {item.assetKey}: {item.value}
                            </span>
                        ))}
                    </div>
                </Tooltip>

                <Tooltip
                    position="top"
                    target={
                        <div className={st.infoItem}>
                            <div className={`${st.infoLabel} xmas-color-white`}>
                                <Icon className={st.icon} item={check} />
                                {t('main.lp_reward.available')}
                            </div>
                            <div className={cn(st.infoValue, st.available)}>${availableToClaim.toFixed(2)}</div>
                        </div>
                    }
                >
                    <div className={st.column}>
                        {availableToClaimByAsset.map((item) => (
                            <span key={`available-${item.assetKey}`}>
                                {item.assetKey}: {item.value}
                            </span>
                        ))}
                    </div>
                </Tooltip>
            </div>

            <div className={st.actionButton}>
                <Button
                    className={`${st.button} xmas-pool-btn`}
                    fluid
                    color="white"
                    onClick={handleClaimButtonClick}
                    disabled={!isAuth}
                >
                    <Trans ns="PoolPage" i18nKey="main.lp_reward.claim" />
                </Button>
            </div>
        </div>
    );
};

export default LPReward;
