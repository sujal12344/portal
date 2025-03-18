import { useTranslation } from 'react-i18next';
import { useNavigate, useLocation } from 'react-router-dom';
import { useSetRecoilState } from 'recoil';

import Button from '$/components/common/Button';
import Title from '$/components/common/Title';
import useEffectiveCallback from '$/hooks/useEffectiveCallback';

import filtersAtom, { DEFAULT_FILTERS } from '../../state/filters';
import st from './EmptyIssue.module.scss';

const EmptyIssue = ({ animalType }: { animalType: string }): JSX.Element => {
    const navigate = useNavigate();
    const { pathname } = useLocation();
    const { t } = useTranslation();

    const setFilters = useSetRecoilState(filtersAtom);

    const handleResetFilters = useEffectiveCallback(() => {
        navigate(pathname, { replace: true });
        setFilters(DEFAULT_FILTERS);
    });

    return (
        <div className={st.emptyIssue}>
            <Title className={st.text}>
                {t('marketplace.empty_issue_animals', { animalType })}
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
