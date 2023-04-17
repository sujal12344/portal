import React, { FC } from 'react';
import { Trans } from 'react-i18next';

import classes from './AutoFarmSelectCheckbox.module.sass';

interface AutoFarmSelectCheckboxProps {
    checked: boolean;
    onChange: (checked: boolean) => void;
}
const AutoFarmSelectCheckbox: FC<AutoFarmSelectCheckboxProps> = ({ checked, onChange }) => (
    <div className={classes.root}>
        <label className={classes.inner}>
            <p className={classes.text}>
                <Trans i18nKey="fight.auto_farm_select" />
            </p>
            <input
                type="checkbox"
                checked={checked}
                onChange={(e) => onChange(e.target.checked)}
                className={classes.checkbox}
            />
        </label>
    </div>
);

export default AutoFarmSelectCheckbox;
