import cn from 'classnames';
import { useTranslation } from 'react-i18next';
import { Link } from 'react-router-dom';

import { ROUTES } from '$/constants';
import { animalsEnum } from '$/hooks/animals/useAnimalParams';

import st from '../HatchPage.module.scss';
import useFeatureFlag from '$/hooks/features/useFeatureFlag';

const AnimalToHatch = ({ pathname }: { pathname: string }): JSX.Element => {
    const { t } = useTranslation();
    const isEagleEnabled = useFeatureFlag('EAGLE_ENABLED');
    const links = [
        {
            type: animalsEnum.DUCK,
            url: ROUTES.HATCH_DUCK,
            title: t('header.hatch_duck'),
        },
        {
            type: animalsEnum.TURTLE,
            url: ROUTES.HATCH_TURTLE,
            title: t('header.hatch_turtle'),
        },
        {
            type: animalsEnum.CANINE,
            url: ROUTES.HATCH_CANINE,
            title: t('header.hatch_canine'),
        },
        {
            type: animalsEnum.FELINE,
            url: ROUTES.HATCH_FELINE,
            title: t('header.hatch_feline'),
        },
        {
            type: animalsEnum.EAGLE,
            url: ROUTES.HATCH_EAGLE,
            title: t('header.hatch_eagle'),
        },
        {
            type: animalsEnum.BULL,
            url: ROUTES.HATCH_BULL,
            title: t('header.hatch_bull'),
        },
    ];

    return (
        <div className={st.routesContainer}>
            <h5>Select an animal to hatch</h5>
            <div className={st.linksContainer}>
                {links.map(({ url, title }) => {
                    if (!isEagleEnabled && url === ROUTES.HATCH_EAGLE) return;

                    return (
                        <Link
                            to={url}
                            key={title}
                            className={cn(
                                { [st.active]: pathname === url },
                                st.hatchLinks,
                                'hatch-page-animal-links-event',
                                { 'hatch-page-animal-links-event-active': pathname === url },
                            )}
                        >
                            {title}
                        </Link>
                    );
                })}
            </div>
        </div>
    );
};

export default AnimalToHatch;
