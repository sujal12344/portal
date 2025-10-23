import cn from 'classnames';
import { ReactNode } from 'react';

import Spinner from '$/components/common/Spinner';
import Title from '$/components/common/Title';
import { formatCurrency } from '$/services/utils';

import { toFixed8 } from '$/utils/formatNumber';
import classes from './BalancePage.module.scss';
interface Props {
    cover?: string;
    title: string;
    balance: number;
    price: number;
    tags?: ReactNode;
    isLoading?: boolean;
    mainControls: ReactNode;
    children?: ReactNode;
    className?: string;
}

const BalanceItemTemplate = (props: Props): JSX.Element => {
    const { cover, title, balance, price, tags, mainControls, isLoading, children, className } = props;

    return (
        <div className={cn(classes.item, { [classes.loading]: isLoading }, 'balance-page-item-event')}>
            <p className={classes.title}>
                {cover && <img src={cover} className={cn(classes.ico, className)} alt="cover" />}
                {title}
            </p>

            <div className={classes.content}>
                <div className={classes.row}>
                    <Title as="div" className={classes.balance}>
                        <span className={classes.rub}>{toFixed8(balance)}</span>
                        <span className={classes.usd}>{formatCurrency(price * balance)}</span>
                    </Title>

                    {tags}

                    {mainControls}
                </div>

                {children}
            </div>

            {isLoading && <Spinner className={classes.spinner} />}
        </div>
    );
};

export default BalanceItemTemplate;
