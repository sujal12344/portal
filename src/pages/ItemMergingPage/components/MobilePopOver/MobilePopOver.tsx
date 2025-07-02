import { Trans, useTranslation } from 'react-i18next';
import { Popover, PopoverBody, PopoverHeader } from 'reactstrap';

import { Duckling } from '$shared/types';
import { IDuckDetailsV2 } from '$shared/types/ducks';
import { toAsset } from '$shared/domain/amounts';
import { getAssetNameById } from '$shared/domain/constants';
import { Assets } from '$shared/constants';
import { IArtefactV2 } from '$shared/types/items';

import DucklingImage from '../../assets/duckling.svg';
import DuckImage from '../../assets/duck.svg';
import st from './MobilePopOver.module.scss';
import { MergeableItemProps, RecipeDataProps } from '../../assets/types';
import TransactionButton from '../TransactionButton/TransactionButton';
import GenericItem from '../GenericItem/GenericItem';

interface Props {
    isOpen: boolean;
    toggle: () => void;
    target: string;
    item: MergeableItemProps;
    prize: string;
    buttonData: RecipeDataProps;
    artefacts: IArtefactV2[] | undefined;
    assetId: string;
    assetValue: number;
    refetch;
    disabled;
    ducks?: IDuckDetailsV2[];
    ducklings?: Duckling[];
    summedSelectedBabyDucksValue: number;
    onResetSummedValue: () => void;
    ducksSelectedRecipe: RecipeDataProps | undefined;
    SelectDuckButton: JSX.Element;
}

const MobilePopOver = ({
    isOpen,
    toggle,
    target,
    item,
    disabled,
    assetId,
    assetValue,
    artefacts,
    buttonData,
    prize,
    refetch,
    ducklings,
    onResetSummedValue,
    summedSelectedBabyDucksValue,
    ducksSelectedRecipe,
    ducks,
    SelectDuckButton,
}: Props): JSX.Element => {
    const { t } = useTranslation(['ItemCraftingPage', 'translations'], { nsMode: 'fallback' });

    return (
        <Popover flip target={target} isOpen={isOpen} toggle={toggle} className={st.popover} placement="left">
            <PopoverHeader className={st.pHeader}>{t('popover_header')}</PopoverHeader>
            <PopoverBody className={st.pBody}>
                <GenericItem
                    itemImage={item.url}
                    amountNeeded={item.amountNeeded}
                    itemName={item.name}
                    amountOwned={item.quantityOwned}
                    isMobile
                />
                {item.secondaryItem && (
                    <GenericItem
                        itemImage={item.secondUrl}
                        amountNeeded={item.secondaryItemAmount}
                        itemName={item.secondaryItem}
                        amountOwned={item.quantityOwnedSecondary}
                        isMobile
                    />
                )}
                {!item.secondaryItem && (item.ducklingsPercent || item.genValue) && (
                    <>
                        {!item.genValue ? (
                            <GenericItem
                                itemImage={DucklingImage}
                                amountNeeded={item.ducklingsPercent}
                                isDuckling
                                amountOwned={summedSelectedBabyDucksValue}
                                customAlt="duckling"
                                classNames={st.itemImage}
                                isMobile
                            >
                                {SelectDuckButton}
                            </GenericItem>
                        ) : (
                            <GenericItem
                                itemImage={DuckImage}
                                amountNeeded={1}
                                amountOwned={ducks ? ducks.length : 0}
                                classNames={st.imageDuck}
                                customAlt="duck"
                                isMobile
                            >
                                {SelectDuckButton}
                            </GenericItem>
                        )}
                    </>
                )}

                {!disabled && (
                    <>
                        <TransactionButton
                            item={buttonData}
                            prize={prize}
                            ducksSelectedRecipe={ducksSelectedRecipe}
                            ducks={ducks}
                            artefacts={artefacts}
                            assetId={assetId}
                            assetValue={assetValue}
                            refetch={refetch}
                            disabled={disabled}
                            ducklings={ducklings}
                            summedSelectedBabyDucksValue={summedSelectedBabyDucksValue}
                            ducklingPercentage={item.ducklingsPercent}
                            onResetSummedValue={onResetSummedValue}
                            refreshSelectedDucks={onResetSummedValue}
                        />
                        {assetValue > 0 && (
                            <span>
                                <Trans i18nKey="common.cost" />{' '}
                                {toAsset(assetValue, getAssetNameById(assetId) as keyof Assets)}{' '}
                                {getAssetNameById(assetId)}{' '}
                            </span>
                        )}
                    </>
                )}
            </PopoverBody>
        </Popover>
    );
};
export default MobilePopOver;
