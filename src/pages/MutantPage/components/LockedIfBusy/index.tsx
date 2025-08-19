import cn from 'classnames';
import { FC } from 'react';
import { useTranslation } from 'react-i18next';
import { Link, useLocation, useParams } from 'react-router-dom';

import ROUTES from '$/constants/routes';
import { EDuckTabs } from '$/types/duck';
import { ETurtleTabs } from '$/types/turtle';
import getUrl from '$/utils/getUrl';

import { useCheckLock } from '../../hooks';
import st from './LockedIfBusy.module.scss';

interface IProps {
    className?: string;
}

const LockedIfBusy: FC<IProps> = ({ className, children }) => {
    const { nftId } = useParams<{ nftId: string }>();
    const { t } = useTranslation(['AnimalPage', 'translations'], { nsMode: 'fallback' });

    const isLocked = useCheckLock();

    const { pathname } = useLocation();
    const isDuck = pathname.includes('duck');

    if (isLocked) {
        return (
            <div className={cn(st.lockedMessage, className)}>
                <p className={st.text}>
                    {t('main_tab.on_farming.locked.text', {
                        animalType: isDuck ? t('animals.duck') : t('animals.turtle'),
                    })}
                </p>

                <Link
                    to={
                        isDuck
                            ? getUrl(ROUTES.DUCK, { nftId, tab: EDuckTabs.MAIN })
                            : getUrl(ROUTES.TURTLE, { nftId, tab: ETurtleTabs.MAIN })
                    }
                    className={st.link}
                >
                    {t('main_tab.on_farming.locked.link')}
                </Link>
            </div>
        );
    }

    return <>{children}</>;
};

export default LockedIfBusy;
