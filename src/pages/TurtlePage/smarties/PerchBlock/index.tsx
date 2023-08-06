import React, { FC } from 'react';
import { useParams } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import cn from 'classnames';

import imgPerch from '$/assets/svg/perch.svg';
import { useUserPerches } from '$/hooks/items';
import Title from '$/components/common/Title';

import ContentBlock from '../../../DuckPage/components/ContentBlock';
import st from './PerchBlock.module.scss';

const PerchBlock: FC = () => {
    const { nftId } = useParams<{ nftId: string }>();

    const { t } = useTranslation();

    const { userHasPerches, perchColor: backgroundColor } = useUserPerches(nftId);

    return (
        <ContentBlock>
            <div className={st.perchImageContainer} style={{ backgroundColor }}>
                <img src={imgPerch} alt="" />
            </div>

            <Title as="p" size="h2" className={cn(st.perchTitle, { [st.noPerchText]: !userHasPerches })}>
                {userHasPerches
                    ? t('duckpage.farming_tab.perch.with_perch_title')
                    : t('duckpage.farming_tab.perch.without_perch_title')}
            </Title>

            {!userHasPerches && <p>{t('duckpage.farming_tab.perch.without_perch_text')}</p>}
        </ContentBlock>
    );
};

export default PerchBlock;
