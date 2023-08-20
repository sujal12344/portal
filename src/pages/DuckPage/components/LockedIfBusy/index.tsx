import { FC } from 'react';
import { Link, useLocation, useParams } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import cn from 'classnames';

import getUrl from '$/utils/getUrl';
import ROUTES from '$/constants/routes';
import { EDuckTabs } from '$/types/duck';
import { ETurtleTabs } from '$/types/turtle';

import { useCheckLock } from '../../hooks';
import st from './LockedIfBusy.module.scss';

interface IProps {
    className?: string;
}

const LockedIfBusy: FC<IProps> = ({ className, children }) => {
    const { nftId } = useParams<{ nftId: string }>();
    const { t } = useTranslation();

    const isLocked = useCheckLock();

    const { pathname } = useLocation();
    const isDuck = pathname.includes('duck');

    if (isLocked) {
        return (
            <div className={cn(st.lockedMessage, className)}>
                <p className={st.text}>{t('duckpage.locked.text')}</p>

                <Link
                    to={
                        isDuck
                            ? getUrl(ROUTES.DUCK, { nftId, tab: EDuckTabs.MAIN })
                            : getUrl(ROUTES.TURTLE, { nftId, tab: ETurtleTabs.MAIN })
                    }
                    className={st.link}
                >
                    {t('duckpage.locked.link')}
                </Link>
            </div>
        );
    }

    return <>{children}</>;
};

export default LockedIfBusy;
