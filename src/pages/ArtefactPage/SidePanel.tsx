import { Trans } from 'react-i18next';
import { useRecoilValue } from 'recoil';

import AuctionPanel from './AuctionPanel';
import PlaceBidPanel from './PlaceBidPanel';
import BuyoutPrice from './components/BuyoutPrice';
import CurrentAuction from './components/CurrentAuction';
import DucksInHouse from './components/DucksInHouse';
import PreviousAuctions from './components/PreviousAuctions';
import CancelAuctionButton from './components/buttons/CancelAuctionButton';
import InstantBuyButton from './components/buttons/InstantBuyButton';
import useAuctionHandlers from './hooks/useAuctionHandlers';
import useItemOwnership from './hooks/useItemOwnership';
import usePageData from './hooks/usePageData';
import { isPlaceBidPanelOpenedAtom } from './state/view-states';
import st from './ArtefactPage.module.scss';
import useAuth from '$/hooks/useAuth';
import useFetchAccountBoosters from '$/hooks/users/useFetchAccountBoosters';
import Tooltip from '$/components/common/Tooltip';

const SidePanel = (): JSX.Element | null => {
    const { artefact: item } = usePageData();
    const { showStartAuctionPanel } = useAuctionHandlers();
    const showPlaceBidPanel = useRecoilValue(isPlaceBidPanelOpenedAtom);
    const { isOwnedByCurrentAddress } = useItemOwnership();
    const { userAddress } = useAuth();
    const { data: accountBoosters } = useFetchAccountBoosters(userAddress || '');

    if (!item) {
        return null;
    }

    if (showStartAuctionPanel) {
        return <AuctionPanel />;
    }

    if (showPlaceBidPanel) {
        return <PlaceBidPanel />;
    }

    const { assetId, onSale, auction, name, boostValue } = item;

    const itemTitleKey = `artefacts.types.${name?.replaceAll('-', '_')?.toLowerCase()}.title`;
    const itemDescriptionKey = `artefacts.types.${name?.replaceAll('-', '_')?.toLowerCase()}.description`;
    let itemDescription = <Trans i18nKey={itemDescriptionKey} values={item.level ? { level: item.level } : {}} />;

    if (item?.name.includes('ART-FEED') && accountBoosters?.some((boost) => boost === 'ART-XSOCK')) {
        const feedNumber = Number(item.name.match(/\d+/)?.[0]);
        if (feedNumber) {
            const boosterBonus = feedNumber / 5; // 20%
            itemDescription = (
                <Trans
                    i18nKey="artefacts.art_feed_with_boost_description"
                    values={{ value: `${feedNumber} (+${boosterBonus})` }}
                    components={{ span: <span className={st.boosterValueText} /> }}
                />
            );
        }
    }

    const getHyperLink = () => {
        const itemName = item.name.toLocaleLowerCase();
        const nameSplited = itemName.split('-');
        return `https://waves-ducks-1.gitbook.io/guides/items-pets-artifacts-and-how-to-customize-your-duck#${
            nameSplited[nameSplited.length - 1]
        }`;
    };
    return (
        <>
            <div className="main-info main-info-double-footer">
                <div className="main-info__header">
                    <h2 className="main-info__title">
                        <Trans i18nKey={itemTitleKey} />
                    </h2>

                    <div className="main-info__header-buttons">
                        {onSale && isOwnedByCurrentAddress && <CancelAuctionButton />}
                    </div>
                </div>

                <div className="main-info__address">{assetId}</div>

                <div className="main-info__description">
                    <Tooltip
                        target={itemDescription}
                        position="top"
                        isHideTooltip={!accountBoosters?.some((boost) => boost === 'ART-XSOCK') || name !== 'ART-XSOCK'}
                    >
                        {
                            <>
                                <Trans i18nKey={'artefacts.types.art_xsock.title'} />
                                {': '}
                                <Trans i18nKey={'artefacts.types.art_xsock.description'} />
                            </>
                        }
                    </Tooltip>
                    <br />
                    {item.name === 'DUCK-MANTLE-0' && (
                        <span className={st.warn}>
                            <Trans i18nKey={'mantle.warning'} />
                        </span>
                    )}
                    <br />

                    <a href={getHyperLink()} target="_blank" rel="noreferrer">
                        Guide description
                    </a>
                </div>

                {boostValue && (
                    <Trans i18nKey={`portfolio.artefact_boost_text`} values={{ boostValue: `${boostValue / 10}%` }} />
                )}

                {auction && <div className="main-info__description">{auction.description}</div>}

                {onSale && !isOwnedByCurrentAddress && (
                    <div className="main-info__prices">
                        <div className="price-card price-card--substrate">
                            <BuyoutPrice />
                            <InstantBuyButton />
                        </div>
                    </div>
                )}

                <DucksInHouse item={item} />
            </div>

            <div className="bids">
                {onSale && <CurrentAuction />}
                <PreviousAuctions />
            </div>
        </>
    );
};

export default SidePanel;
