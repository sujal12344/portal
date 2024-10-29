import cn from 'classnames';
import { FC, useCallback } from 'react';
import { useTranslation } from 'react-i18next';

import Title from '$/components/common/Title';

import { useFilters } from '../../hooks';
import { EDealTypes } from '../../types';
import st from './DealType.module.scss';

interface IProps {
    className?: string;
}

const DealType: FC<IProps> = ({ className }) => {
    const { t } = useTranslation();

    const { currentParam, handleChangeParam } = useFilters('dealType');

    const isAuction = currentParam === EDealTypes.AUCTION;

    const handleClick = useCallback((newDealType) => () => handleChangeParam(newDealType), [handleChangeParam]);

    return (
        <div className={className}>
            <Title as="p" size="h3" className={st.title}>
                {t('marketplace.deal_type.title')}
            </Title>

            <div
                className={cn(st.tabs, { [st.auction]: isAuction }, 'marketplace-filter-tabs-event', {
                    'marketplace-filter-tabs-auction-event': isAuction,
                })}
            >
                <button
                    type="button"
                    className={cn(st.btn, { [st.active]: !isAuction })}
                    onClick={handleClick(EDealTypes.INSTANT)}
                >
                    <span className={st.text}>{t('marketplace.deal_type.instant')}</span>
                </button>

                <button
                    type="button"
                    className={cn(st.btn, { [st.active]: isAuction })}
                    onClick={handleClick(EDealTypes.AUCTION)}
                >
                    <span className={st.text}>{t('marketplace.deal_type.auction')}</span>
                </button>
            </div>
        </div>
    );
};

export default DealType;
