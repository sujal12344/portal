import cn from 'classnames';
import { FC } from 'react';
import { useTranslation } from 'react-i18next';
import { Link } from 'react-router-dom';

import Title from '$/components/common/Title';
import ROUTES from '$/constants/routes';

import st from './MetaVerseBtn.module.scss';

interface IProps {
    className?: string;
}

const MetaVerseBtn: FC<IProps> = ({ className }) => {
    const { t } = useTranslation();

    return (
        <Link className={cn(st.metaVerseBtn, 'metaverse-button-event', className)} to={ROUTES.PLAY_AND_EARN_MODAL}>
            <Title as="span" size="h3" className={st.btnText}>
                {t('sidebar.nav.play_and_earn')}
            </Title>
        </Link>
    );
};

export default MetaVerseBtn;
