import cn from 'classnames';
import { FC } from 'react';
import { useTranslation } from 'react-i18next';

import { DUCK_COLORS } from '$shared/constants';

import Title from '$/components/common/Title';
import TooltipItem from '$/components/old-pages/Portfolio/TooltipItem';
import { fireUpgradeMantleModal } from './components/UpdateLevelModal';
import useAuth from '$/hooks/useAuth';

import st from '../Artefact/Artefact.module.scss';
import { Card } from '../Card';
import transactionService from '$/services/api/transaction';
import { authService } from '$/services/authentication';
import { showSuccessMessage } from '$/services/utils';
import { SetterOrUpdater } from 'recoil';

interface IProps {
    artefact: {
        id: string;
        level: number;
        eggInvested: number;
        blacklisted: boolean;
    };
    num: number;
    onMantleUpgraded: () => void;
    onClick?: () => void;
    updateState?: SetterOrUpdater<string>;
}

const FreeMantle: FC<IProps> = ({ artefact, onMantleUpgraded, onClick, num, updateState }) => {
    const { t } = useTranslation(['PortfolioPage', 'translations'], { nsMode: 'fallback' });

    const { authType, userAddress } = useAuth();
    const { id, level, eggInvested, blacklisted } = artefact;

    const getLevel = () => {
        if (artefact.hasOwnProperty('level')) {
            return (
                <TooltipItem
                    content={t('common.mantle_tooltip', { lvl: level })}
                    id={`mantle_lvl_${id}`}
                    placement="top"
                >
                    <div className={cn('bg-gray duck-badge generation level-tag', st.badge)}>
                        {`${level} LVL `}
                        <i className="fas fa-arrow-alt-circle-up" />
                    </div>
                </TooltipItem>
            );
        }
    };

    const handleUpgradeMantle = () => {
        fireUpgradeMantleModal({
            t,
            authType,
            currentLevel: level,
            artefactId: id,
            userAddress,
            alreadyInvested: eggInvested,
        }).then(() => {
            if (onMantleUpgraded) {
                onMantleUpgraded();
            }
        });
    };

    const onSellMantle = async () => {
        if (!id) throw new Error('AssetId is Missing!');

        const exportFee = Math.min(Math.floor(eggInvested / 100) * 5, 10_0000_0000);

        try {
            const { waitForTransaction } = await transactionService.invokeAuthService(
                authService.exportMantle,
                authType,
                id,
                exportFee,
            );

            await waitForTransaction();
            if (updateState) {
                updateState(`${id}${level}`);
            }
            showSuccessMessage(t, 'start_mantle_trade_success', { level });
        } catch (err) {
            console.error(err);
        }
    };
    const isMaxLevel = level === 339;
    return (
        <Card
            background={`#${DUCK_COLORS.U}`}
            cover={<img src="/ducks/artefacts/mantle.svg" alt={t('mantle.free_mantle')} />}
            footer={
                !blacklisted
                    ? {
                          text: t('mantle.select_duck'),
                          [!isMaxLevel ? 'secondButton' : '']: {
                              text: t('mantle.upgrade'),
                              onClick: handleUpgradeMantle,
                          },
                          bottomButton:
                              eggInvested >= 1e8
                                  ? {
                                        text: t('mantle.export'),
                                        onClick: onSellMantle,
                                    }
                                  : undefined,
                      }
                    : { buttonClassName: st.disabled }
            }
            onClick={onClick}
        >
            <Title as="h3" size="h2" className={st.titleContainer}>
                {t('mantle.mantle')}
                {getLevel()}
                {num !== undefined && num > 1 && <p className={st.number}>{num}x</p>}
            </Title>
            {isMaxLevel && <p className={st.warn}>{t('mantle.max_level')}</p>}
            {blacklisted && <p className={st.warn}>{t('mantle.blacklisted')}</p>}

            <p className={st.text}>{t('mantle.text')}</p>
        </Card>
    );
};

export default FreeMantle;
