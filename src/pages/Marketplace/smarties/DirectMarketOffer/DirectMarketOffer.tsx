import React, { useMemo } from 'react';
import { useRecoilValue } from 'recoil';
import { useTranslation } from 'react-i18next';

import type { ArtefactType } from '$shared/types';
import { DECIMAL } from '$shared/constants';

import artefactService from '$/services/api/artefact';
import useDirectMarketItemPrice from '$/hooks/direct-market/useDirectMarketItemPrice';
import useDirectMarketItem from '$/hooks/direct-market/useDirectMarketItem';
import Title from '$/components/common/Title';
import { Card } from '$/components/Cards/Card';
import Text from '$/components/common/Text';

import { cosmeticItemsUpdatingAtom } from '../../state/updates';
import useDirectBuy from '../../hooks/useDirectBuy';
import st from './DirectMarketOffer.module.scss';

interface Props {
    itemType: ArtefactType;
}

const DirectMarketOffer = ({ itemType }: Props): JSX.Element => {
    const { t } = useTranslation();
    const isUpdating = useRecoilValue(cosmeticItemsUpdatingAtom);
    const { data: { maxQuantity = 0, soldQuantity = 0 } = {} } = useDirectMarketItem(itemType);
    const { price, assetName: priceAssetName } = useDirectMarketItemPrice(itemType);
    const buy = useDirectBuy(itemType);
    const type = useMemo(() => itemType.replace('-', '_').toLowerCase(), [itemType]);
    const title = useMemo(() => t(`artefacts.types.${type}.title`), [t, type]);
    const description = useMemo(() => t(`artefacts.types.${type}.description`), [t, type]);

    const footer = useMemo(
        () => ({
            text: t('artefact.buy', { instantBuyPrice: price / DECIMAL[priceAssetName], asset: priceAssetName }),
            buttonClassName: st.button,
            disabled: isUpdating,
        }),
        [price, priceAssetName, t, isUpdating],
    );
    const soldText = maxQuantity
        ? t('artefact.sold_with_max', { sold: soldQuantity, max: maxQuantity })
        : t('artefact.sold', { sold: soldQuantity });

    return (
        <Card
            isAuth
            className={st.artefact}
            coverClassName={st.cover}
            cover={<img src={artefactService.getItemImage(itemType)} alt={title} />}
            footer={footer}
            onClick={buy}
        >
            <Title as="h3" size="h2" className={st.titleContainer}>
                <span className={st.title}>{title}</span>
            </Title>
            <Text size="small">{description}</Text>

            <span className={st.stockLeft}>
                {maxQuantity && soldQuantity >= maxQuantity ? t('artefact.out_of_stock') : soldText}
            </span>
        </Card>
    );
};

export default DirectMarketOffer;
