import { Trans } from 'react-i18next';
import { Link } from 'react-router-dom';

import { TurtleBreedingLinks } from '$shared/utils/links';

import { ROUTES } from '$/constants';

import st from './header.module.scss';

const Header = (): JSX.Element => (
    <div className="content-heading">
        <small>
            <Trans i18nKey="turtles_breeding.description" />
        </small>
        <div className={st.linkContainer}>
            <a
                className={st.linkContent}
                rel="noreferrer noopener"
                target="_blank"
                href={TurtleBreedingLinks.HowToBreed}
            >
                <Trans i18nKey="guide.breeding" />
            </a>
            <Link
                className={st.linkContent}
                to={{
                    pathname: ROUTES.BREEDING_CALCULATOR,
                    state: { isDuck: false },
                }}
            >
                <Trans i18nKey="header.breeding_calculator" />
            </Link>
        </div>
    </div>
);

export default Header;
