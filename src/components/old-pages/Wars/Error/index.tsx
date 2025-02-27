import { FC } from 'react';
import { useTranslation } from 'react-i18next';

import type { WarsState } from '$shared/types';

import classes from './Error.module.sass';

interface ErrorProps {
    wars: WarsState;
}
const Error: FC<ErrorProps> = ({ wars }) => {
    const { t } = useTranslation('translations');

    return (
        <div className={classes.root}>
            <div className={classes.space} />
            <div className={classes.aside}>
                {}
                <h2 dangerouslySetInnerHTML={{ __html: t(`${wars.error}_title`) }} />
                {}
                <div dangerouslySetInnerHTML={{ __html: t(`${wars.error}_text`) }} />
            </div>
        </div>
    );
};

export default Error;
