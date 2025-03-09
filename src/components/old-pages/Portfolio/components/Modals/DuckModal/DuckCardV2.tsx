import { useMemo, VFC } from 'react';

import { IDuckDetailsV2 } from '$shared/types/ducks';

import DuckV2 from '$/components/Cards/DuckV2';

interface Props {
    duck: IDuckDetailsV2;
    disableForm: boolean;
    onSelect: (duck: IDuckDetailsV2) => Promise<void>;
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
