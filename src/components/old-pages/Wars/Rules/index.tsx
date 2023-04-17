import React, { FC } from 'react';
import { Link } from 'react-router-dom';
import { Trans, useTranslation } from 'react-i18next';

import classes from './Rules.module.sass';

const Rules: FC = () => {
    const { t } = useTranslation('translations');
    return (
        <div className={classes.root}>
            <div className={classes.space} />
            <div className={classes.content}>
                <h2>
                    <Trans i18nKey="fight.rules_title" />
                </h2>
                <br />
                {/* eslint-disable-next-line react/no-danger */}
                <div dangerouslySetInnerHTML={{ __html: t('fight.rules_text') }} />
                <div className={classes.action__container}>
                    <Link to="/promo/fight" className={`${classes.action} btn btn-primary btn-lg`}>
                        <Trans i18nKey="fight.go_back" />
                    </Link>
                </div>
            </div>
        </div>
    );
};

export default Rules;
