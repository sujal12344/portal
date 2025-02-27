import { useMemo, VFC } from 'react';

import type { IDuckDetails } from '$shared/types';

import { Duck } from '$/components/Cards';

interface Props {
    duck: IDuckDetails;
    disableForm: boolean;
    onSelect: (duck: IDuckDetails) => Promise<void>;
}

const DuckCard: VFC<Props> = ({ duck, disableForm, onSelect }) => {
    const selectDuck = useMemo(() => {
        if (disableForm) {
            return;
        }

        return async () => onSelect(duck);
    }, [duck, disableForm, onSelect]);

    return (
        <Duck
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
