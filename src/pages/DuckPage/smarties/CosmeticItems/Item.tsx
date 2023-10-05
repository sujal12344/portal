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

interface IProps {
    group: Lowercase<DuckConnectionType>;
    name?: NftName;
    assetId?: assetId;
    availableItems: AssetDetails[];
    isLocked?: boolean;
}

const CosmeticItem: FC<IProps> = ({ group, name, assetId, isLocked, availableItems }) => {
    const { t } = useTranslation();
    const { isOpen, ref, setOpen } = useToggleOpen();
    const handleSelectClick = useEffectiveCallback(() => {
        if (assetId || isLocked) {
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
                className={cn(st.cosmeticItem, { [st.inactive]: isLocked || !!assetId })}
                onClick={handleSelectClick}
                onKeyPress={handleSelectOnEnterPress}
                ref={ref}
            >
                {assetId && name ? (
                    <>
                        <img src={artefactService.getItemImage(name)} alt={group} />
                        {/* <Button size="small" className={st.cancel} color="white" disabled={isLocked}> */}
                        {/*    <Icon item={icoCancel} /> */}
                        {/* </Button> */}
                    </>
                ) : (
                    <span className={cn(st.selectText, { [st.isOpen]: isOpen })}>{t('cosmetic.select')}</span>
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
