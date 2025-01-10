import { useTranslation } from 'react-i18next';

import st from './TokensContent.module.scss';

interface Props {
    imgSrc: string;
    type: 'main_token' | 'transaction_token' | 'share_token' | 'vEGG' | 'SPICE' | 'PETE';
    title?: string;
}

const TokenItem = ({ imgSrc, type, title }: Props): JSX.Element => {
    const { t } = useTranslation();

    return (
        <div key={imgSrc} className={st.item}>
            <div className={st.img}>
                <img src={imgSrc} alt={type} />
            </div>

            <div>
                <p className={st.title}>{title || t(`guide_page.content.metaverse.${type}.title`)}</p>

                {t(`guide_page.content.metaverse.${type}.text`)}
            </div>
        </div>
    );
};

export default TokenItem;
