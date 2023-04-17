import cn from 'classnames';
import { useTranslation } from 'react-i18next';
import { forwardRef } from 'react';

import Text from '$/components/common/Text';
import { ROUTES } from '$/constants';
import Button from '$/components/common/Button';
import DucklingLifecycle from '$/components/DucklingLifecycle';

import commonSt from '../../Landing.module.scss';
import getItems from './config';
import useDollarPrice from './hooks';
import st from './RaiseDuckling.module.scss';

interface Props {
    id: string;
}

const RaiseDuckling = forwardRef<HTMLDivElement, Props>(({ id }, ref): JSX.Element => {
    const { t } = useTranslation();
    const dollarPrice = useDollarPrice();

    return (
        <section id={id} ref={ref} className={cn(commonSt.section, 'ui-section', 'js-snap-section')}>
            <h2 className={commonSt.title}>{t('landing_main.raise_duckling.title')}</h2>

            <p className={cn(commonSt.text, st.text)}>{t('landing_main.raise_duckling.text')}</p>

            <DucklingLifecycle className={st.ducklingContainer} />

            <div className={st.itemsList}>
                {getItems(t, dollarPrice).map(({ title, text }) => (
                    <article key={text} className={st.item}>
                        <p className={st.itemTitle}>{title}</p>

                        <Text transparent>{text}</Text>
                    </article>
                ))}
            </div>

            <Button external size="big" className={cn(commonSt.button, st.button)} href={ROUTES.HATCH_DUCKLING}>
                {t('landing_main.raise_duckling.button')}
            </Button>
        </section>
    );
});

RaiseDuckling.displayName = 'RaiseDuckling';

export default RaiseDuckling;
