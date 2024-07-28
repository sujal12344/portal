import React, { FC, useContext } from 'react';
import { useTranslation } from 'react-i18next';
import cn from 'classnames';

import Title from '$/components/common/Title';
import { DockingContext, useDockingPrice } from '$/hooks/items/UseDocking';
import useOracleStaticValue from '$/hooks/oracle/useOracleStaticValue';
import useDiscountedPrice from '$/hooks/balances/useDiscountedPrice';

import ContentBlock from '../../../DuckPage/components/ContentBlock';
import st from './DockingBlock.module.scss';
import ShowDocking from './ShowDocking';

const DockingBlock: FC = () => {
    const { t } = useTranslation();

    const { userHasDockings, dockingColor: backgroundColor, dockingColorLetter } = useContext(DockingContext);
    const { data: price } = useOracleStaticValue('caninePerchFee');
    const discountedPrice = useDiscountedPrice(price);
    const { data: dockingPrice } = useDockingPrice(Number(price));

    return (
        <ContentBlock>
            <div className={st.perchImageContainer} style={{ backgroundColor }}>
                {ShowDocking(dockingColorLetter)}
            </div>

            <Title as="p" size="h2" className={cn(st.perchTitle, { [st.noPerchText]: !userHasDockings })}>
                {userHasDockings
                    ? t('canine_page.farming_tab.docking.with_docking_title')
                    : t('canine_page.farming_tab.docking.without_docking_title')}
            </Title>

            {!userHasDockings && (
                <p>
                    {t('canine_page.farming_tab.docking.without_docking_text', {
                        eggValue: Number(dockingPrice) / 1e8,
                        vEggsValue: Number(discountedPrice?.spentCoupons ?? 0) / 1e8,
                    })}
                </p>
            )}
        </ContentBlock>
    );
};

export default DockingBlock;
