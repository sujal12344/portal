import { useRecoilValue } from 'recoil';

import artefactService from '$/services/api/artefact';

import useFetchMergingItemsByDataTx from '../ItemMergingPage/assets/useFetchMergingItemsByDataTx';
import HighestBid from './components/HighestBid';
import AcceptHighestBidButton from './components/buttons/AcceptHighestBidButton';
import AddDuckToHouseButton from './components/buttons/AddDuckToHouseButton';
import BuyPerchButton from './components/buttons/BuyPerchButton';
import CloseAuctionPanelButton from './components/buttons/CloseAuctionPanelButton';
import CloseBidPanelButton from './components/buttons/CloseBidPanelButton';
import CraftButton from './components/buttons/CraftButton';
import MakeBidButton from './components/buttons/MakeBidButton';
import OpenAuctionPanelButton from './components/buttons/OpenAuctionPanelButton';
import OpenBidPanelButton from './components/buttons/OpenBidPanelButton';
import SelectArtefactToUseButton from './components/buttons/SelectArtefactToUseButton';
import SelectDuckButton from './components/buttons/SelectDuckButton';
import StakeDuckHouseButton from './components/buttons/StakeDuckHouseButton';
import StartAuctionButton from './components/buttons/StartAuctionButton';
import UseButton from './components/buttons/UseButton';
import { DUCK_LIST_MODAL_TYPE } from './constants';
import useAuctionHandlers from './hooks/useAuctionHandlers';
import useItemOwnership from './hooks/useItemOwnership';
import usePageData from './hooks/usePageData';
import { isPlaceBidPanelOpenedAtom } from './state/view-states';
import StartShakeButton from './components/buttons/StartShakeButton';
import CancelAuctionButton from './components/buttons/CancelAuctionButton';

const Footer = (): JSX.Element | null => {
    const { artefact: item, bids } = usePageData();
    const showPlaceBidPanel = useRecoilValue(isPlaceBidPanelOpenedAtom);
    const { showStartAuctionPanel } = useAuctionHandlers();
    const { isOwnedByCurrentAddress } = useItemOwnership();
    const { data: recipe } = useFetchMergingItemsByDataTx();

    if (!item) {
        return null;
    }

    const isWearable = artefactService.isWearable(item.name);
    const isUsableOnArtefact = artefactService.isUsableOnArtefact(item.name);
    const isMirror = artefactService.isSplitMirror(item.name);
    const isScarf = artefactService.isXmasScarf(item.name);
    const isRecipe = recipe.some((recipe) => recipe.name === item.name);
    const isUsableOnDuck = artefactService.isUsableOnDuck(item.name);
    const isShakeable = artefactService.isShakeable(item.name);
    const { onSale } = item;
    const craftButton = isRecipe ? <CraftButton itemName={item.name} /> : null;

    if (showPlaceBidPanel) {
        return (
            <div className="price-card">
                <CloseBidPanelButton />
                <MakeBidButton />
            </div>
        );
    }

    if (showStartAuctionPanel) {
        return (
            <div className="price-card">
                <CloseAuctionPanelButton />
                <StartAuctionButton />
            </div>
        );
    }

    if (onSale && isOwnedByCurrentAddress) {
        return (
            <div className="price-card">
                <HighestBid />
                <CancelAuctionButton />
                <AcceptHighestBidButton />
            </div>
        );
    }
    if (onSale && !isOwnedByCurrentAddress) {
        return (
            <div className="price-card">
                <HighestBid />
                <OpenBidPanelButton />
            </div>
        );
    }

    if (isOwnedByCurrentAddress) {
        const isContainable = artefactService.isContainable(item.name);
        const isStaked = item.isStaked;

        if (isContainable) {
            return isStaked ? (
                <div className="price-card">
                    <AddDuckToHouseButton artefact={item} />
                    <StakeDuckHouseButton artefact={item} />
                    <BuyPerchButton />
                </div>
            ) : (
                <div className="price-card">
                    <StakeDuckHouseButton artefact={item} />
                    <OpenAuctionPanelButton />
                </div>
            );
        }

        if (isShakeable) {
            return (
                <div className="price-card">
                    {isWearable && (
                        <SelectDuckButton
                            transKey="artefact.modal.select_duck_to_dress.title"
                            modelType={DUCK_LIST_MODAL_TYPE.SELECT_DUCK_TO_DRESS}
                        />
                    )}
                    <StartShakeButton transKey="artefact.modal.start_shake" artefactId={item.assetId} />
                    <OpenAuctionPanelButton />
                    {craftButton}
                </div>
            );
        }

        if (isWearable) {
            return (
                <div className="price-card">
                    <SelectDuckButton
                        transKey="artefact.modal.select_duck_to_dress.title"
                        modelType={DUCK_LIST_MODAL_TYPE.SELECT_DUCK_TO_DRESS}
                    />
                    <OpenAuctionPanelButton />
                    {craftButton}
                </div>
            );
        }

        if (isMirror) {
            return (
                <div className="price-card">
                    <SelectDuckButton
                        transKey="artefact.modal.select_animal_to_copy.title_generic"
                        modelType={DUCK_LIST_MODAL_TYPE.SELECT_DUCK_TO_COPY}
                    />
                    <OpenAuctionPanelButton />
                </div>
            );
        }

        if (isUsableOnDuck) {
            return (
                <div className="price-card">
                    <SelectDuckButton
                        transKey="artefact.modal.select_duck_to_dress.title"
                        modelType={DUCK_LIST_MODAL_TYPE.SELECT_DUCK_TO_POTION}
                    />
                    <OpenAuctionPanelButton />
                    {craftButton}
                </div>
            );
        }

        if (isScarf) {
            return (
                <div className="price-card">
                    <SelectDuckButton
                        transKey="artefact.modal.add_69_farming_power_to_a_duck.title"
                        modelType={DUCK_LIST_MODAL_TYPE.SELECT_DUCK_TO_COPY}
                    />
                    <OpenAuctionPanelButton />
                </div>
            );
        }

        if (isUsableOnArtefact) {
            return (
                <div className="price-card">
                    <SelectArtefactToUseButton />
                    <OpenAuctionPanelButton />
                    {craftButton}
                </div>
            );
        }

        return (
            <div className="price-card">
                <UseButton />
                <OpenAuctionPanelButton />
                {craftButton}
            </div>
        );
    }

    return null;
};

export default Footer;
