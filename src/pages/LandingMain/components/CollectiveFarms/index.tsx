import cn from 'classnames';
import { forwardRef } from 'react';
import { useTranslation } from 'react-i18next';

import { ROUTES } from '$/constants';
import Button from '$/components/common/Button';

import commonSt from '../../Landing.module.scss';
import useData from './hooks';
import st from './CollectiveFarms.module.scss';

interface Props {
    id: string;
}

const CollectiveFarms = forwardRef<HTMLDivElement, Props>(({ id }, ref): JSX.Element => {
    const { t } = useTranslation();
    const { farms, minAPY, maxAPY } = useData();

    return (
        <section id={id} ref={ref} className={cn(commonSt.section, 'ui-section', 'js-snap-section')}>
            <h2 className={commonSt.title}>{t('landing_main.farms.title')}</h2>

            <p className={cn(commonSt.text, st.text)}>{t('landing_main.farms.text')}</p>

            <p className={st.percentageDesc}>{t('landing_main.farms.apy')}</p>

            <p className={st.percentage}>
                {minAPY}...{maxAPY}%
            </p>

            <ul className={st.farmsList}>
                {farms.map(({ cover }) => (
                    <img key={cover} className={st.farm} src={cover} alt="" />
                ))}
            </ul>

            <Button external size="big" className={cn(commonSt.button, st.button)} href={ROUTES.COLLECTIVE_FARMS}>
                {t('landing_main.farms.button')}
            </Button>
        </section>
    );
});

CollectiveFarms.displayName = 'CollectiveFarms';

export default CollectiveFarms;
