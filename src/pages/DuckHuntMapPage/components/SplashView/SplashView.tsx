import React, { ReactNode } from 'react';

import HuntText from '$/components/duck-hunt/HuntText';
import Text from '$/components/common/Text';

import classes from './SplashView.module.css';

interface Props {
    cover?: ReactNode;
    title: string;
    subtitle?: string;
    footer?: ReactNode;
}

const SplashView = ({ cover, title, subtitle, footer }: Props): JSX.Element => (
    <div className={classes.wrapper}>
        <div className={classes.overlay}>
            {cover && <div className={classes.image}>{cover}</div>}
            <HuntText size="h2" thin color="black">
                {title}
            </HuntText>
            <Text>{subtitle}</Text>
        </div>
        {footer}
    </div>
);

export default SplashView;
