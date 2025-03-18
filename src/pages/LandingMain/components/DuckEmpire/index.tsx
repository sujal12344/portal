import cn from 'classnames';
import { ForwardedRef, forwardRef, useRef } from 'react';
import { useTranslation } from 'react-i18next';
import { generatePath } from 'react-router-dom';

import Button from '$/components/common/Button';
import Text from '$/components/common/Text';
import Title from '$/components/common/Title';
import { ROUTES } from '$/constants';
import { use100RarityEggProduction } from '$/hooks/balances';
import useAuth from '$/hooks/useAuth';

import commonSt from '../../Landing.module.scss';
import { getItems } from './config';
import st from './DuckEmpire.module.scss';
import { useStrategiesObserver } from './hooks';

interface Props {
    id: string;
    className?: string;
}

const DuckEmpire = ({ id, className }: Props, ref: ForwardedRef<HTMLDivElement>): JSX.Element => {
    const { t } = useTranslation();
    const { userAddress } = useAuth();
    const eggProduction = use100RarityEggProduction();
    const strategiesRef = useRef<HTMLDivElement>(null);
    const isIntoView = useStrategiesObserver(strategiesRef);

    return (
        <section id={id} ref={ref} className={cn(commonSt.section, 'ui-section', 'js-snap-section', className)}>
            <h2 className={commonSt.title}>{t('landing_main.duck_empire.title')}</h2>

            <p className={cn(commonSt.text, st.text)}>{t('landing_main.duck_empire.text')}</p>

            <div ref={strategiesRef} className={cn(st.itemsList, { [st.showItemsList]: isIntoView })}>
                {getItems(t, eggProduction).map(({ imgSrc, title, yellow, text }) => (
                    <article className={st.item} key={title}>
                        <img className={st.img} src={imgSrc} alt={title} />

                        <Title as="h3" size="h2">
                            {title}
                            <br />
                            <span className={st.yellow}>{yellow}</span>
                        </Title>

                        <Text transparent className={st.itemText}>
                            {text}
                        </Text>
                    </article>
                ))}
            </div>

            <Button
                external
                size="big"
                className={cn(commonSt.button, st.button)}
                href={
                    userAddress
                        ? generatePath(ROUTES.NEW_FARM, { address: userAddress, tab: 'all', page: null })
                        : ROUTES.WELCOME
                }
            >
                {t('landing_main.duck_empire.button')}
            </Button>
        </section>
    );
};

export default forwardRef(DuckEmpire);
