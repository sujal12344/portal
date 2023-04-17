import React, { FC } from 'react';
import { useTranslation } from 'react-i18next';
import cn from 'classnames';

import imgPickaxe from '$/assets/svg/pickaxe.svg';
import Title from '$/components/common/Title';

import ContentBlock from '../../components/ContentBlock';
import st from './PickaxeBlock.module.scss';

const PickaxeBlock: FC = () => {
    const { t } = useTranslation();

    const userHasPickaxes = false;

    return (
        <ContentBlock>
            <div className={st.perchImageContainer}>
                <img src={imgPickaxe} alt="pickaxe" />
            </div>

            <Title as="p" size="h2" className={cn(st.perchTitle, { [st.noPerchText]: !userHasPickaxes })}>
                {userHasPickaxes
                    ? t('duckpage.duckcraft_tab.suit.with_pickaxe_title')
                    : t('duckpage.duckcraft_tab.suit.without_pickaxe_title')}
            </Title>

            {!userHasPickaxes && <p>{t('duckpage.duckcraft_tab.suit.without_pickaxe_text')}</p>}
        </ContentBlock>
    );
};

export default PickaxeBlock;
