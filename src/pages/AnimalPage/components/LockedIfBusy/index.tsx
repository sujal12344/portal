import cn from 'classnames';
import { FC } from 'react';
import { useTranslation } from 'react-i18next';
import { Link, useLocation, useParams } from 'react-router-dom';

import ROUTES from '$/constants/routes';
import { ETurtleTabs } from '$/types/turtle';
import getUrl from '$/utils/getUrl';

import { useCheckLock } from '../../hooks';
import st from './LockedIfBusy.module.scss';
import { AnimalType } from '$shared/types/animals';

interface IProps {
    className?: string;
    animalType: AnimalType;
}

const LockedIfBusy: FC<IProps> = ({ className, children, animalType }) => {
    const { nftId } = useParams<{ nftId: string }>();
    const { t } = useTranslation();

    const isLocked = useCheckLock();

    const { pathname } = useLocation();
    const isDuck = pathname.includes('duck');

    if (isLocked) {
        return (
            <div className={cn(st.lockedMessage, className)}>
                <p className={st.text}>{isDuck ? t('duckpage.locked.text') : t('turtle_page.locked.text')}</p>

                <Link to={getUrl(ROUTES[animalType], { nftId, tab: ETurtleTabs.MAIN })} className={st.link}>
                    {isDuck ? t('duckpage.locked.link') : t('turtle_page.locked.link')}
                </Link>
            </div>
        );
    }

    return <>{children}</>;
};

export default LockedIfBusy;
