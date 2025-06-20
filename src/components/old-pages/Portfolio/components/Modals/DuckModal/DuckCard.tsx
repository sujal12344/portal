import { useMemo, VFC } from 'react';

import DuckV2 from '$/components/Cards/DuckV2';
import { IDuckDetailsLocked } from '$shared/types/ducks';

interface Props {
    duck: IDuckDetailsLocked;
    disableForm: boolean;
    onSelect: (duck: IDuckDetailsLocked) => Promise<void>;
}

const DuckCard: VFC<Props> = ({ duck, disableForm, onSelect }) => {
    const selectDuck = useMemo(() => {
        if (disableForm) {
            return;
        }

        return async () => onSelect(duck);
    }, [duck, disableForm, onSelect]);

    return (
        <DuckV2
            withoutLink
            withoutGeneration
            withoutExtra
            key={duck.assetId}
            disabled={disableForm}
            buttonText="Select"
            params={duck}
            onClick={selectDuck}
        />
    );
};

export default DuckCard;
