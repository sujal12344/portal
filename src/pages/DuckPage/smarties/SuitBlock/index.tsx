import React, { FC } from 'react';
import { useTranslation } from 'react-i18next';
import cn from 'classnames';

import imgSuit from '$/assets/svg/suit.svg';
import { useSuits } from '$/hooks/items';
import Title from '$/components/common/Title';

import ContentBlock from '../../components/ContentBlock';
import st from './SuitBlock.module.scss';

const SuitBlock: FC = () => {
    const { t } = useTranslation();

    const { data: suitsCount } = useSuits();

    const userHasSuits = Boolean(suitsCount);

    return (
        <ContentBlock>
            <div className={st.perchImageContainer}>
                <img src={imgSuit} alt="" />
            </div>

            <Title as="p" size="h2" className={cn(st.perchTitle, { [st.noPerchText]: !userHasSuits })}>
                {userHasSuits
                    ? t('duckpage.metarace_tab.suit.with_suit_title')
                    : t('duckpage.metarace_tab.suit.without_suit_title')}
            </Title>

            {!userHasSuits && <p>{t('duckpage.metarace_tab.suit.without_suit_text')}</p>}
        </ContentBlock>
    );
};

export default SuitBlock;
