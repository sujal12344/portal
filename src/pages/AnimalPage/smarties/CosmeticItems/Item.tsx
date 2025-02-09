import React, { FC } from 'react';
import { useTranslation } from 'react-i18next';
import cn from 'classnames';

import type { AssetDetails, DuckConnectionType, NftName } from '$shared/types';

import artefactService from '$/services/api/artefact';
import { useToggleOpen } from '$/hooks/useToggleOpen';
import useEffectiveCallback from '$/hooks/useEffectiveCallback';
import { useSubmitOnEnterPress } from '$/hooks/form-elements';

import Selection from './Selection';
import st from './CosmeticItems.module.scss';
import Remove from './Remove';

interface IProps {
    group: Lowercase<DuckConnectionType>;
    name?: NftName;
    assetId?: assetId;
    boostValue?: number;
    availableItems: AssetDetails[];
    isLocked?: boolean;
    disabled?: boolean;
    className?: string;
    isOwner: boolean;
    isMutant: boolean;
    isMutantFarming: boolean;
}

const CosmeticItem: FC<IProps> = ({
    group,
    name,
    assetId,
    isLocked,
    availableItems,
    disabled,
    className,
    isOwner,
    isMutant,
    isMutantFarming,
    boostValue,
}) => {
    if (group === 'helmet' || group === 'mask') return null;
    const { t } = useTranslation();
    const { isOpen, ref, setOpen } = useToggleOpen();
    const handleSelectClick = useEffectiveCallback(() => {
        if (!assetId && (isLocked || disabled || !isOwner)) {
            return;
        }
        if (assetId) {
            setOpen(!isOpen);
            return;
        }

        setOpen(!isOpen);
    });

    const handleSelectOnEnterPress = useSubmitOnEnterPress(handleSelectClick);

    return (
        <div className={cn(st.itemContainer, className)}>
            <div
                role="radiogroup"
                tabIndex={-1}
                className={cn(st.cosmeticItem, {
                    [st.mutantFarmingItem]: isMutantFarming,
                    [st.mutantCosmeticItem]: isMutant && !isMutantFarming,
                })}
                onClick={handleSelectClick}
                onKeyPress={handleSelectOnEnterPress}
                ref={ref}
            >
                {assetId && name ? (
                    <>
                        {isOwner && (
                            <span
                                className={cn(st.removeText, {
                                    [st.isOpen]: isOpen,
                                    [st.mutantRemoveText]: isMutant,
                                })}
                            >
                                {t('cosmetic.remove')}
                            </span>
                        )}
                        {isOpen && (
                            <div className={st.removeTooltip}>
                                <Remove name={name} />
                            </div>
                        )}
                    </>
                ) : null}
                {assetId && name && boostValue ? (
                    <>
                        <span className={st.boostText}>+{boostValue / 10}%</span>
                        <img src={artefactService.getItemImage(name)} alt={group} />
                    </>
                ) : (
                    isOwner && (
                        <span
                            className={cn(st.selectText, {
                                [st.isOpen]: isOpen,
                                [st.mutantSelectText]: isMutant,
                            })}
                        >
                            {disabled ? t('cosmetic.blocked') : t('cosmetic.select')}
                        </span>
                    )
                )}
                {!assetId && isOpen && (
                    <div className={st.selectionTooltip}>
                        <Selection content={availableItems} />
                    </div>
                )}
            </div>
            <p
                className={cn(st.itemName, {
                    [st.mutantItemName]: isMutant,
                    [st.mutantFarmingItemName]: isMutantFarming,
                })}
            >
                {t(`cosmetic.${group}`)}
            </p>
        </div>
    );
};

export default CosmeticItem;
