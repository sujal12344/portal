import { SyntheticEvent } from 'react';
import { Trans } from 'react-i18next';

import Button from '$/components/common/Button';

import classes from '../BalancePage.module.scss';

interface Props {
    title: string;
    onClick: (event: SyntheticEvent) => void;
}

const ActionButton = ({ title, onClick }: Props): JSX.Element => (
    <Button fluid size="small" color="black" className={classes.btn} onClick={onClick}>
        <Trans i18nKey={title} ns="BalancePage" />
    </Button>
);

export default ActionButton;
