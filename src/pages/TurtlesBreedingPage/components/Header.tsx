import React from 'react';
import { Trans } from 'react-i18next';

import useAppConfig from '$/hooks/useAppConfig';

const Header = (): JSX.Element => {
    const BREEDING_GUIDE_LINK = useAppConfig('GUIDE_LINK', 'BREEDING');

    return (
        <div className="content-heading">
            <small>
                <Trans i18nKey="turtles_breeding.description" />
            </small>

            <a className="content-heading-guide" rel="noreferrer noopener" target="_blank" href={BREEDING_GUIDE_LINK}>
                <Trans i18nKey="guide.breeding" />
            </a>
        </div>
    );
};

export default Header;
