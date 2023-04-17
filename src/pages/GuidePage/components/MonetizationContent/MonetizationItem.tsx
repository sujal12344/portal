import React from 'react';
import { useTranslation } from 'react-i18next';

import st from './MonetizationContent.module.scss';

interface Props {
    imgSrc: string;
    type: 'farming' | 'metaverse' | 'trade';
    price?: string | number;
}

const MonetizationItem = ({ imgSrc, type, price }: Props): JSX.Element => {
    const { t } = useTranslation();

    return (
        <div key={imgSrc} className={st.item}>
            <div className={st.img}>
                <img src={imgSrc} alt="" />
            </div>

            <div className={st.content}>
                <p className={st.title}>{t(`guide_page.content.monetization.${type}.title`)}</p>
                <p className={st.value}>{t(`guide_page.content.monetization.${type}.value`, { price })}</p>

                {t(`guide_page.content.monetization.${type}.text`)}
            </div>
        </div>
    );
};

export default MonetizationItem;
