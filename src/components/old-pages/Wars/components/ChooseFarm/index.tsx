import React, { FC } from 'react';
import { Trans } from 'react-i18next';
import { Link } from 'react-router-dom';

import classes from './ChooseFarm.module.sass';

const ChooseFarm: FC = () => (
    <div className={classes.root}>
        <h2 className={classes.title}>
            <Trans i18nKey="fight.choose_farm_title" />
        </h2>
        <p className={classes.text}>
            <Trans i18nKey="fight.choose_farm_text" />
        </p>
        <Link className={`${classes.action} btn btn-primary btn-lg`} to="/promo/fight/farms">
            <Trans i18nKey="fight.choose_farm_button" />
        </Link>
    </div>
);

export default ChooseFarm;
