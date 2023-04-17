import { FC } from 'react';
import { useHistory, useLocation } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { useSetRecoilState } from 'recoil';

import useEffectiveCallback from '$/hooks/useEffectiveCallback';
import Title from '$/components/common/Title';
import Button from '$/components/common/Button';
import useRentalStaticKeys from '$/hooks/marketplace-rental/useRentalStaticKeys';

import { DEFAULT_FILTERS, filtersAtom } from '../../state/filters';
import st from './EmptyIssue.module.scss';

const EmptyIssue: FC = () => {
    const history = useHistory();
    const { pathname } = useLocation();
    const { t } = useTranslation();

    const setFilters = useSetRecoilState(filtersAtom);
    const { minRewardPercentage, maxRewardPercentage } = useRentalStaticKeys();

    const handleResetFilters = useEffectiveCallback(() => {
        history.replace(pathname);
        setFilters({ ...DEFAULT_FILTERS, rewardFrom: minRewardPercentage, rewardTo: maxRewardPercentage });
    });

    return (
        <div className={st.emptyIssue}>
            <Title className={st.text}>
                {t('marketplace.empty_issue')}
                <br />
                {t('marketplace.reset_filters_text')}
            </Title>

            <Button fluid size="big" onClick={handleResetFilters}>
                {t('marketplace.reset_filters')}
            </Button>
        </div>
    );
};

export default EmptyIssue;
