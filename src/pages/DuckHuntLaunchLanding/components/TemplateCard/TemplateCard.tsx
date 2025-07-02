import cn from 'classnames';
import { ReactNode } from 'react';
import { useTranslation } from 'react-i18next';

import Text from '$/components/common/Text';

import st from './TemplateCard.module.css';

interface Props {
    imgSrc: string;
    title: string;
    difficulty: string;
    kitNeeded: string;
    time: string;
    children: ReactNode;
    color: 'green' | 'red';
    className?: string;
    reward: number;
}

const TemplateCard = ({
    imgSrc,
    title,
    difficulty,
    kitNeeded,
    time,
    children,
    color,
    className,
    reward,
}: Props): JSX.Element => {
    const { t } = useTranslation('DuckHunt');
    return (
        <article className={cn(st.card, className)}>
            <div className={st.top}>
                <div className={st.topContent}>
                    <Text as="p" className={st.title}>
                        {t(title)}
                    </Text>

                    <dl>
                        <div className={st.line}>
                            <dt className={st.dt}>{t('common.card.keys.difficulty')}</dt>
                            <dd className={cn(st.dd, st[color])}>{t(difficulty)}</dd>
                        </div>

                        <div className={st.line}>
                            <dt className={st.dt}>{t('common.card.keys.kitNeeded')}</dt>
                            <dd className={cn(st.dd, st[color])}>{t(kitNeeded)}</dd>
                        </div>

                        <div className={st.line}>
                            <dt className={st.dt}>{t('common.card.keys.time')}</dt>
                            <dd className={cn(st.dd, st[color])}>{t(time)}</dd>
                        </div>
                    </dl>
                </div>

                <img className={st.img} src={imgSrc} alt="" />
            </div>

            <div className={st.content}>
                {children}

                <Text as="p" className={st.reward}>
                    {t('common.card.reward')} ${reward} in $EGG
                </Text>
            </div>
        </article>
    );
};

export default TemplateCard;
