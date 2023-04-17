import { FC } from 'react';
import { useTranslation } from 'react-i18next';
import cn from 'classnames';

import { DECIMAL } from '$shared/constants';

import imgGlasses from '$/assets/svg/optic-glasses.svg';
import { useGlasses } from '$/hooks/items';
import useDappStatic from '$/hooks/dapp/useDappStatic';
import duckHuntService from '$/services/api/duck-hunt';
import Title from '$/components/common/Title';

import ContentBlock from '../../components/ContentBlock';
import st from './GlassesBlock.module.scss';

const GlassesBlock: FC = () => {
    const { t } = useTranslation();

    const { data: glassesCount } = useGlasses();
    const { data: glassesPrice } = useDappStatic(duckHuntService, 'accessItemPrice');
    const userHasGlasses = Boolean(glassesCount);
    const glassesPriceTitle = glassesPrice ? glassesPrice / DECIMAL.SPICE : 0;

    return (
        <ContentBlock>
            <div className={st.perchImageContainer}>
                <img src={imgGlasses} alt="" />
            </div>

            <Title as="p" size="h2" className={cn(st.perchTitle, { [st.noPerchText]: !userHasGlasses })}>
                {userHasGlasses
                    ? t('duckpage.hunt_tab.glasses.with_glasses_title')
                    : t('duckpage.hunt_tab.glasses.without_glasses_title')}
            </Title>

            {!userHasGlasses && (
                <p>{t('duckpage.hunt_tab.glasses.without_glasses_text', { price: glassesPriceTitle })}</p>
            )}
        </ContentBlock>
    );
};

export default GlassesBlock;
