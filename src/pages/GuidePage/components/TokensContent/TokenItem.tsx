import React from 'react';
import { useTranslation } from 'react-i18next';

import st from './TokensContent.module.scss';

interface Props {
    imgSrc: string;
    type: 'main_token' | 'transaction_token' | 'share_token' | 'game_token';
}

const TokenItem = ({ imgSrc, type }: Props): JSX.Element => {
    const { t } = useTranslation();

    return (
        <div key={imgSrc} className={st.item}>
            <div className={st.img}>
                <img src={imgSrc} alt={type} />
            </div>

            <div>
                <p className={st.title}>{t(`guide_page.content.metaverse.${type}.title`)}</p>

                {t(`guide_page.content.metaverse.${type}.text`)}
            </div>
        </div>
    );
};

export default TokenItem;
