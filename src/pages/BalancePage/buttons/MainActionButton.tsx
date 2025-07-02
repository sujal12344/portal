import cn from 'classnames';
import { SyntheticEvent } from 'react';
import { Trans } from 'react-i18next';

import Button from '$/components/common/Button';

import classes from '../BalancePage.module.scss';

interface CommonProps {
    title: string;
    external?: boolean;
}

interface LinkProps extends CommonProps {
    href?: string;
    onClick?: never;
}

interface ButtonProps extends CommonProps {
    href?: never;
    onClick?: (event: SyntheticEvent) => void;
}

type Props = LinkProps | ButtonProps;

const MainActionButton = ({ title, href, external, onClick }: Props): JSX.Element => (
    <Button
        fluid
        size="small"
        className={cn(classes.btn, classes.mainAction)}
        external={external}
        href={href}
        onClick={onClick}
    >
        <Trans i18nKey={title} ns="BalancePage" />
    </Button>
);

export default MainActionButton;
