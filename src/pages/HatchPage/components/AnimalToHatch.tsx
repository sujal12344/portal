import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import cn from 'classnames';

import { ROUTES } from '$/constants';
import { animalsEnum } from '$/hooks/animals/useAnimalParams';
import useFeatureFlag from '$/hooks/features/useFeatureFlag';

import st from '../HatchPage.module.scss';

const AnimalToHatch = ({ pathname }: { pathname: string }): JSX.Element => {
    const { t } = useTranslation();
    const { isEnabled } = useFeatureFlag('FELINES_ENABLED', { withLoading: true });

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
    ].filter((link) => (!isEnabled ? link.type !== animalsEnum.FELINE : true));

    return (
        <div className={st.routesContainer}>
            <h5>Select an animal to hatch</h5>
            <div className={st.linksContainer}>
                {links.map(({ url, title }) => (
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
                ))}
            </div>
        </div>
    );
};

export default AnimalToHatch;
