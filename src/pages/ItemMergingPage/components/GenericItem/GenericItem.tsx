import { useTranslation } from 'react-i18next';
import cn from 'classnames';

import st from './GenericItem.module.scss';

type GenericItemProps = {
    itemName?: string;
    itemImage: string | undefined;
    amountNeeded?: number;
    amountOwned?: number;
    isPrize?: boolean;
    isDuckling?: boolean;
    children?: JSX.Element;
    customAlt?: string;
    classNames?: string;
    targetId?: string;
    isMobile?: boolean;
};

const GenericItem = ({
    itemName,
    itemImage,
    amountNeeded,
    amountOwned,
    isPrize = false,
    isDuckling = false,
    children,
    customAlt,
    classNames,
    targetId,
    isMobile,
}: GenericItemProps): JSX.Element => {
    const { t } = useTranslation('ArtefactsTypes');

    return (
        <div
            className={cn(st.itemContainer, { [st.itemContainerMobile]: isMobile, [st.isPrizeMobile]: isPrize })}
            id={targetId && targetId}
        >
            <div className={st.paramsContainer}>
                <img src={itemImage} alt={customAlt || itemName} className={cn(st.image, classNames)} />
                {!isPrize && (
                    <span
                        style={
                            Number(amountOwned) < Number(amountNeeded)
                                ? { background: '#cc7373' }
                                : { background: 'white' }
                        }
                        className={!isDuckling ? st.amount : st.amountPercent}
                    >
                        {!isDuckling
                            ? `${amountOwned}/${amountNeeded}`
                            : `${amountOwned?.toFixed(2)}%/${amountNeeded}%`}
                    </span>
                )}
            </div>
            {itemName && <span className={st.itemName}>{t(itemName)}</span>}
            {children}
        </div>
    );
};

export default GenericItem;
