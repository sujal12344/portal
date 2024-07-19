import { FC } from 'react';
import { Link, useLocation, useParams } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import cn from 'classnames';

import { AnimalType } from '$shared/types/animals';

import getUrl from '$/utils/getUrl';
import ROUTES from '$/constants/routes';
import { ETurtleTabs } from '$/types/turtle';
import { EDuckTabs } from '$/types/duck';

import { useCheckLock } from '../../hooks';
import st from './LockedIfBusy.module.scss';

interface IProps {
    className?: string;
    animalType?: AnimalType;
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
                <p className={st.text}>{isDuck ? t('duckpage.locked.text') : t('turtlepage.locked.text')}</p>

                <Link
                    to={
                        animalType
                            ? getUrl(ROUTES[animalType], { nftId, tab: ETurtleTabs.MAIN })
                            : getUrl(ROUTES.DUCK, { nftId, tab: EDuckTabs.MAIN })
                    }
                    className={st.link}
                >
                    {isDuck ? t('duckpage.locked.link') : t('turtlepage.locked.link')}
                </Link>
            </div>
        );
    }

    return <>{children}</>;
};

export default LockedIfBusy;
