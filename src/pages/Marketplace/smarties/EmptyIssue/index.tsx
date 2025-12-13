import { useTranslation } from 'react-i18next';
import { useNavigate, useLocation } from 'react-router-dom';
import { useSetRecoilState } from 'recoil';

import Button from '$/components/common/Button';
import Title from '$/components/common/Title';
import useEffectiveCallback from '$/hooks/useEffectiveCallback';

import filtersAtom, { DEFAULT_FILTERS } from '../../state/filters';
import st from './EmptyIssue.module.scss';
import { capitalize } from '$shared/utils';

const EmptyIssue = ({ animalType }: { animalType: string }): JSX.Element => {
    const navigate = useNavigate();
    const { pathname } = useLocation();
    const { t } = useTranslation('MarketplacePage');

    const setFilters = useSetRecoilState(filtersAtom);

    const handleResetFilters = useEffectiveCallback(() => {
        navigate(pathname, { replace: true });
        setFilters(DEFAULT_FILTERS);
    });

    const capitalizedAnimalType = animalType
        ? capitalize(t(`animals.${animalType}`, { ns: 'translations' }))
        : capitalize(t('animals.all', { ns: 'translations' }));

    return (
        <div className={st.emptyIssue}>
            <Title className={st.text}>
                {t('empty_issue_animals', { animalType: capitalizedAnimalType })}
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
