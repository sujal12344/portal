import cn from 'classnames';
import { FC } from 'react';
import { useTranslation } from 'react-i18next';
import { Link, useLocation, useParams } from 'react-router-dom';

import { AnimalType } from '$shared/types/animals';

import ROUTES from '$/constants/routes';
import { EDuckTabs } from '$/types/duck';
import { ETurtleTabs } from '$/types/turtle';
import getUrl from '$/utils/getUrl';

import { useCheckDuckLock } from '../../hooks';
import st from './LockedIfBusy.module.scss';
import { IDuckDetailsLocked } from '$shared/types/ducks';

interface IProps {
    data: IDuckDetailsLocked;
    className?: string;
    animalType?: AnimalType;
}

const LockedIfBusy: FC<IProps> = ({ data, className, children, animalType }) => {
    const { nftId } = useParams<{ nftId: string }>();
    const { t } = useTranslation();

    const isLocked = useCheckDuckLock(data);

    const { pathname } = useLocation();
    const isDuck = pathname.includes('duck');

    if (isLocked) {
        return (
            <div className={cn(st.lockedMessage, className)}>
                <p className={st.text}>{isDuck ? t('duckpage.locked.text') : t('turtle_page.locked.text')}</p>

                <Link
                    to={
                        animalType
                            ? getUrl(ROUTES[animalType], { nftId, tab: ETurtleTabs.MAIN })
                            : getUrl(ROUTES.DUCK, { nftId, tab: EDuckTabs.MAIN })
                    }
                    className={st.link}
                >
                    {isDuck ? t('duckpage.locked.link') : t('turtle_page.locked.link')}
                </Link>
            </div>
        );
    }

    return <>{children}</>;
};

export default LockedIfBusy;
