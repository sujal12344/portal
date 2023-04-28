import cn from 'classnames';
import { FC } from 'react';
import { Trans } from 'react-i18next';

import TooltipItem from '$/components/old-pages/Portfolio/TooltipItem';
import Icon from '$/components/common/Icon';
import icoTooltip from '$/assets/sprite/tooltip.svg';

import classes from './Footer.module.css';

export type Props = {
    priceImpact: number;
    minimumToReceive: number;
    receiveCurrency: string;
};

const DANGER_PRICE_IMPACT = 100;

const Footer: FC<Props> = ({ priceImpact, minimumToReceive, receiveCurrency }) => (
    <div className={classes.footer}>
        <div className={cn(classes.footerItem, priceImpact >= DANGER_PRICE_IMPACT && classes.dangerColor)}>
            <div className={classes.footerItemLabel}>
                <Trans i18nKey="pool.trade_modal.price_impact" />
                <TooltipItem
                    defaultOpen
                    id="tooltip_trade"
                    placement="right"
                    content={<Trans i18nKey="pool.trade_modal.price_impact_tooltip" />}
                >
                    <span className={classes.footerItemTooltip}>
                        <Icon className={classes.tooltipIcon} item={icoTooltip} />
                    </span>
                </TooltipItem>
            </div>
            <div className={classes.footerItemValue}>{priceImpact.toFixed(2)}%</div>
        </div>

        <div className={classes.footerItem}>
            <div className={classes.footerItemLabel}>
                <Trans i18nKey="pool.trade_modal.minimum_to_receive" />
            </div>
            <div className={classes.footerItemValue}>
                ~{minimumToReceive.toFixed(5)} {receiveCurrency}
            </div>
        </div>
    </div>
);

export default Footer;
