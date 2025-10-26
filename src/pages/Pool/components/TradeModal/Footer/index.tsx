import cn from 'classnames';
import { FC } from 'react';
import { Trans } from 'react-i18next';

import Button from '$/components/common/Button';
import Icon from '$/components/common/Icon';
import Input from '$/components/common/Input';
import TooltipItem from '$/components/old-pages/Portfolio/TooltipItem';
import useEffectiveCallback from '$/hooks/useEffectiveCallback';

import classes from './Footer.module.css';

const icoTooltip = '/img/assets/sprite/tooltip.svg';

type Props = {
    priceImpact: number;
    minimumToReceive: number;
    receiveCurrency: string;
    minToReceivePercentage: number;
    setMinToReceivePercentage: (percentage) => void;
};

const DANGER_PRICE_IMPACT = 100;
const PERCENTAGE_1 = -1;
const PERCENTAGE_2 = -2;

const Footer: FC<Props> = ({
    priceImpact,
    minimumToReceive,
    receiveCurrency,
    minToReceivePercentage,
    setMinToReceivePercentage,
}) => {
    const onInputChange = useEffectiveCallback((e) => {
        let value = e.target.value;
        if (+value >= 0) {
            value = -1;
        }
        setMinToReceivePercentage(value);
    });

    const onFirstButtonPress = useEffectiveCallback(() => {
        setMinToReceivePercentage(PERCENTAGE_1);
    });

    const onSecondButtonPress = useEffectiveCallback(() => {
        setMinToReceivePercentage(PERCENTAGE_2);
    });

    return (
        <div className={classes.footer}>
            <div className={cn(classes.footerItem, priceImpact >= DANGER_PRICE_IMPACT && classes.dangerColor)}>
                <div className={classes.footerItemLabel}>
                    <Trans ns="PoolPage" i18nKey="trade_modal.price_impact" />
                    <TooltipItem
                        defaultOpen
                        id="tooltip_trade"
                        placement="right"
                        content={<Trans ns="PoolPage" i18nKey="trade_modal.price_impact_tooltip" />}
                    >
                        <span className={classes.footerItemTooltip}>
                            <Icon className={classes.tooltipIcon} item={icoTooltip} />
                        </span>
                    </TooltipItem>
                </div>
                <div className={classes.footerItemValue}>{priceImpact ? priceImpact.toFixed(2) : 0}%</div>
            </div>

            <div className={classes.footerItem}>
                <div className={classes.footerItemLabel}>
                    <Trans ns="PoolPage" i18nKey="trade_modal.minimum_to_receive" />
                    <Button
                        className={cn([
                            classes.percentageButton,
                            +minToReceivePercentage === PERCENTAGE_1 && classes.activeButton,
                        ])}
                        onClick={onFirstButtonPress}
                    >
                        {PERCENTAGE_1}%
                    </Button>
                    <Button
                        className={cn([
                            classes.percentageButton,
                            +minToReceivePercentage === PERCENTAGE_2 && classes.activeButton,
                        ])}
                        onClick={onSecondButtonPress}
                    >
                        {PERCENTAGE_2}%
                    </Button>
                    <Input
                        name="buyoutPrice"
                        type="number"
                        containerClassName={classes.inputContainer}
                        postfixClassName={cn([
                            classes.inputPostfix,
                            +minToReceivePercentage !== PERCENTAGE_2 &&
                                +minToReceivePercentage !== PERCENTAGE_1 &&
                                classes.activeButton,
                        ])}
                        className={cn([
                            classes.input,
                            +minToReceivePercentage !== PERCENTAGE_2 &&
                                +minToReceivePercentage !== PERCENTAGE_1 &&
                                classes.activeButton,
                        ])}
                        value={String(minToReceivePercentage)}
                        onChange={onInputChange}
                        postfix="%"
                        max={0}
                        step={1}
                    />
                </div>
                <div className={classes.footerItemValue}>
                    ~{minimumToReceive ? minimumToReceive.toFixed(5) : 0} {receiveCurrency}
                </div>
            </div>
        </div>
    );
};

export default Footer;
