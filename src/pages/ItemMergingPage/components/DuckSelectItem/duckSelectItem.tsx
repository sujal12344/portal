import { VFC } from 'react';
import { TFunction } from 'react-i18next';

import { IDuckDetailsV2 } from '$shared/types/ducks';

import DuckV2 from '$/components/Cards/DuckV2';
import Button from '$/components/common/Button';

import st from './DuckSelectItem.module.scss';

interface Props {
    duck: IDuckDetailsV2;
    disableButton: boolean;
    onSelect: (duck: IDuckDetailsV2) => void;
    isSelected: boolean;
    t: TFunction<'translation', undefined>;
}

const DuckCard: VFC<Props> = ({ duck, onSelect, isSelected, disableButton, t }) => (
    <DuckV2
        withoutLink
        withoutGeneration
        withoutExtra
        key={duck.assetId}
        footerEl={
            <Button
                disabled={disableButton}
                className={isSelected ? st.btnSelected : st.btn}
                onClick={() => onSelect(duck)}
            >
                {t('cosmetic.select')}
            </Button>
        }
        buttonText="Select"
        params={duck}
    />
);

export default DuckCard;
