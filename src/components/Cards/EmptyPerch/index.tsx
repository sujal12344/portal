import { FC } from 'react';
import { useTranslation } from 'react-i18next';

import { DUCK_COLORS } from '$shared/constants';

import Title from '$/components/common/Title';
import { getPerchUrl, getVPerchUrl } from '$/utils/cards';

import st from '../Artefact/Artefact.module.scss';
import { Card } from '../Card';

interface IProps {
    hideFooter?: boolean;
    color: string;
    onClick?: () => void;
    num?: number;
    isVPerch?: boolean;
    footerText?: string;
}

const EmptyPerch: FC<IProps> = ({ hideFooter, color, onClick, num, isVPerch, footerText }) => {
    const { t } = useTranslation();
    return isVPerch ? (
        <Card
            background={`#${DUCK_COLORS[color]}`}
            cover={<img src={getVPerchUrl()} alt={t('vperch.select_duck_alt')} />}
            footer={{ hidden: hideFooter, text: footerText ?? t('vperch.select_duck') }}
            onClick={onClick}
        >
            <Title as="h3" size="h2" className={st.titleContainer}>
                {t('vperch.name')}
                {num !== undefined && num > 1 && <p className={st.number}>{num}x</p>}
            </Title>

            <p className={st.text}>{t('vperch.put_duck')}</p>
        </Card>
    ) : (
        <Card
            background={`#${DUCK_COLORS[color]}`}
            cover={<img src={getPerchUrl(color)} alt={t('perch.select_duck_alt')} />}
            footer={{ text: t('perch.select_duck') }}
            onClick={onClick}
        >
            <Title as="h3" size="h2" className={st.titleContainer}>
                {t('perch.name')}
                {num !== undefined && num > 1 && <p className={st.number}>{num}x</p>}
            </Title>

            <p className={st.text}>{t('perch.put_duck')}</p>
        </Card>
    );
};

export default EmptyPerch;
