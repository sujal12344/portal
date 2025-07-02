import { FC } from 'react';
import { useTranslation } from 'react-i18next';
import { useNavigate, useLocation } from 'react-router-dom';
import { useSetRecoilState } from 'recoil';

import Button from '$/components/common/Button';
import Title from '$/components/common/Title';
import useRentalStaticKeys from '$/hooks/marketplace-rental/useRentalStaticKeys';
import useEffectiveCallback from '$/hooks/useEffectiveCallback';

import { DEFAULT_FILTERS, filtersAtom } from '../../state/filters';
import st from './EmptyIssue.module.scss';

const EmptyIssue: FC = () => {
    const navigate = useNavigate();
    const { pathname } = useLocation();
    const { t } = useTranslation(['MarketplacePage', 'translations'], { nsMode: 'fallback' });

    const setFilters = useSetRecoilState(filtersAtom);
    const { minRewardPercentage, maxRewardPercentage } = useRentalStaticKeys();

    const handleResetFilters = useEffectiveCallback(() => {
        navigate(pathname, { replace: true });
        setFilters({ ...DEFAULT_FILTERS, rewardFrom: minRewardPercentage, rewardTo: maxRewardPercentage });
    });

    return (
        <div className={st.emptyIssue}>
            <Title className={st.text}>
                {t('empty_issue')}
                <br />
                {t('reset_filters_text')}
            </Title>

            <Button fluid size="big" onClick={handleResetFilters}>
                {t('reset_filters')}
            </Button>
        </div>
    );
};

export default EmptyIssue;
