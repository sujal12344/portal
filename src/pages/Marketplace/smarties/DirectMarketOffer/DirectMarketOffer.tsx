import { useMemo, useState } from 'react';
import { Trans, useTranslation } from 'react-i18next';
import { useRecoilValue } from 'recoil';

import { DECIMAL } from '$shared/constants';
import type { ArtefactType } from '$shared/types';

import { Card } from '$/components/Cards/Card';
import Text from '$/components/common/Text';
import Title from '$/components/common/Title';
import useDirectMarketItem from '$/hooks/direct-market/useDirectMarketItem';
import useDirectMarketItemPrice from '$/hooks/direct-market/useDirectMarketItemPrice';
import artefactService from '$/services/api/artefact';

import useBatchBuy from '../../hooks/useBatchBuy';
import useDirectBuy from '../../hooks/useDirectBuy';
import { cosmeticItemsUpdatingAtom } from '../../state/updates';
import st from './DirectMarketOffer.module.scss';
import useAuth from '$/hooks/useAuth';
import useFetchAccountBoosters from '$/hooks/users/useFetchAccountBoosters';
import Tooltip from '$/components/common/Tooltip';

interface Props {
    itemType: ArtefactType;
}

const DirectMarketOffer = ({ itemType }: Props): JSX.Element => {
    const [selectedValue, setSelectedValue] = useState(1);
    const { t } = useTranslation(['ArtefactsTypes', 'MarketplacePage', 'translations'], { nsMode: 'fallback' });
    const { userAddress } = useAuth();
    const { data: accountBoosters } = useFetchAccountBoosters(userAddress || '');
    const isUpdating = useRecoilValue(cosmeticItemsUpdatingAtom);
    const { data: { maxQuantity = 0, soldQuantity = 0 } = {} } = useDirectMarketItem(itemType);
    const { price, assetName: priceAssetName, growPercentage } = useDirectMarketItemPrice(itemType);
    const buy = useDirectBuy(itemType);
    const buyMultiple = useBatchBuy(itemType, selectedValue as integer);
    const type = itemType.replaceAll('-', '_').toLowerCase();
    const title = t(`${type}.title`);
    let description = <Trans ns="ArtefactsTypes" i18nKey={`${type}.description`} />;

    if (itemType.includes('ART-FEED') && accountBoosters?.some((boost) => boost === 'ART-XSOCK')) {
        const feedNumber = Number(itemType.match(/\d+/)?.[0]);
        if (feedNumber) {
            const boosterBonus = feedNumber / 5; //20%
            description = (
                <Trans
                    i18nKey="artefacts.art_feed_with_boost_description"
                    values={{ value: `${feedNumber} (+${boosterBonus})` }}
                    components={{ span: <span className={st.boosterValueText} /> }}
                />
            );
        }
    }

    const footer = useMemo(() => {
        const dropdownOptions: JSX.Element[] = [];
        for (let i = 1; i <= 30; i++) {
            dropdownOptions.push(
                <option className={`${st.selectItem} option-field-event`} key={i} value={i}>
                    {i}
                </option>,
            );
        }

        return {
            text: t('artefact.buy', {
                instantBuyPrice: selectedValue * (price / DECIMAL[priceAssetName]),
                asset: priceAssetName,
            }),
            buttonClassName: st.button,
            disabled: isUpdating,
            dropdown:
                growPercentage > 0 ? null : (
                    <select
                        className={`${st.selectBtn} input-field-event scrollbar-event`}
                        value={selectedValue}
                        onChange={(e) => setSelectedValue(parseInt(e.target.value, 10))}
                        name="select-quantity"
                    >
                        {dropdownOptions}
                    </select>
                ),
        };
    }, [t, selectedValue, price, priceAssetName, isUpdating, growPercentage]);
    const soldText = maxQuantity
        ? t('artefact.sold_with_max', { sold: soldQuantity, max: maxQuantity })
        : t('artefact.sold', { sold: soldQuantity });

    return (
        <Card
            isAuth
            className={`${st.artefact} marketplace-store-items-event`}
            coverClassName={st.cover}
            cover={<img src={artefactService.getItemImageByAssetId(itemType)} alt={title} />}
            footer={footer}
            onClick={selectedValue > 1 ? buyMultiple : buy}
        >
            <Title as="h3" size="h2" className={st.titleContainer}>
                <span className={st.title}>{title}</span>
            </Title>
            <Tooltip
                target={<Text size="small">{description}</Text>}
                position="top"
                isHideTooltip={!accountBoosters?.some((boost) => boost === 'ART-XSOCK')}
            >
                {
                    <>
                        <Trans i18nKey={'art_xsock.title'} ns="ArtefactsTypes" />
                        {': '}
                        <Trans i18nKey={'art_xsock.description'} ns="ArtefactsTypes" />
                    </>
                }
            </Tooltip>

            <span className={st.stockLeft}>
                {maxQuantity && soldQuantity >= maxQuantity ? t('artefact.out_of_stock') : soldText}
            </span>
        </Card>
    );
};

export default DirectMarketOffer;
