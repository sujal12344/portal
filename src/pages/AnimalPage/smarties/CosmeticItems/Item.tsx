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
    availableItems: AssetDetails[];
    isLocked?: boolean;
    disabled?: boolean;
}

const CosmeticItem: FC<IProps> = ({ group, name, assetId, isLocked, availableItems, disabled }) => {
    if (group === 'helmet' || group === 'mask') return null;
    const { t } = useTranslation();
    const { isOpen, ref, setOpen } = useToggleOpen();
    const handleSelectClick = useEffectiveCallback(() => {
        if (!assetId && (isLocked || disabled)) {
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
        <div className={st.itemContainer}>
            <div
                role="radiogroup"
                tabIndex={-1}
                className={cn(st.cosmeticItem)}
                onClick={handleSelectClick}
                onKeyPress={handleSelectOnEnterPress}
                ref={ref}
            >
                {assetId && name ? (
                    <>
                        <span className={cn(st.removeText, { [st.isOpen]: isOpen })}>{t('cosmetic.remove')}</span>
                        {isOpen && (
                            <div className={st.removeTooltip}>
                                <Remove name={name} />
                            </div>
                        )}
                    </>
                ) : null}
                {assetId && name ? (
                    <>
                        <img src={artefactService.getItemImage(name)} alt={group} />
                        {/* <Button size="small" className={st.cancel} color="white" disabled={isLocked}> */}
                        {/*    <Icon item={icoCancel} /> */}
                        {/* </Button> */}
                    </>
                ) : (
                    <span className={cn(st.selectText, { [st.isOpen]: isOpen })}>
                        {disabled ? t('cosmetic.blocked') : t('cosmetic.select')}
                    </span>
                )}
                {!assetId && isOpen && (
                    <div className={st.selectionTooltip}>
                        <Selection content={availableItems} />
                    </div>
                )}
            </div>
            <p className={st.itemName}>{t(`cosmetic.${group}`)}</p>
        </div>
    );
};

export default CosmeticItem;
