import React from 'react';

import HuntText from '$/components/duck-hunt/HuntText';

import classes from './LocationRequiredText.module.css';

const LocationRequiredText = (): JSX.Element => (
    <div className={classes.root}>
        <HuntText size="h2">We need to know your location</HuntText>
    </div>
);

export default LocationRequiredText;
