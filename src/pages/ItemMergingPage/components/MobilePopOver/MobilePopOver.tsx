import { Popover, PopoverBody, PopoverHeader } from 'reactstrap';
import { TFunction } from 'react-i18next';

import { IArtefact } from '$shared/types';

import st from './MobilePopOver.module.scss';
import TransactionButton from '../TransactionButton/TransactionButton';
import { MergeableItemProps, RecipeDataProps } from '../../assets/types';

interface Props {
    isOpen: boolean;
    toggle: () => void;
    target: string;
    item: MergeableItemProps;
    prize: string;
    buttonData: RecipeDataProps;
    artefacts: IArtefact[] | undefined;
    assetId: string;
    assetValue: number;
    refetch;
    t: TFunction<'translation'>;
}

const MobilePopOver = ({
    isOpen,
    toggle,
    artefacts,
    target,
    item,
    prize,
    buttonData,
    t,
    assetId,
    assetValue,
    refetch,
}: Props): JSX.Element => (
    <Popover flip target={target} isOpen={isOpen} toggle={toggle} className={st.popover} placement="left">
        <PopoverHeader className={st.pHeader}>{t('item_crafting.popover_header')}</PopoverHeader>
        <PopoverBody className={st.pBody}>
            <div className={st.imgContainer}>
                <img src={item.url} alt={item.name} className={st.image} />
                <span
                    style={
                        item.quantityOwned > item.amountNeeded ? { background: '#19202E;' } : { background: '#5f0d0d' }
                    }
                    className={st.amount}
                >
                    {item.quantityOwned}/{item.amountNeeded}
                </span>
            </div>
            <span className={st.name}>{t(item.name)}</span>
            {item.quantityOwned > item.amountNeeded && (
                <TransactionButton
                    item={buttonData}
                    prize={prize}
                    artefacts={artefacts}
                    assetId={assetId}
                    assetValue={assetValue}
                    refetch={refetch}
                    t={t}
                />
            )}
        </PopoverBody>
    </Popover>
);

export default MobilePopOver;
