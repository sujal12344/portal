import React, { useEffect, useMemo } from 'react';
import { Trans } from 'react-i18next';
import { useRecoilState, useSetRecoilState } from 'recoil';

import { Duck } from '$/components/Cards';
import { CardTemplate } from '$/components/Cards/Card';

import {
    firstSelectedDuckAtom,
    firstSelectionModalOpenedAtom,
    secondSelectedDuckAtom,
    secondSelectionModalOpenedAtom,
} from '../../states';
import DuckSelectionModal from './DuckSelectionModal';

interface Props {
    type: 'first' | 'second';
}

const DuckSelection = ({ type }: Props): JSX.Element => {
    const [selectedDuck, setSelectedDuck] = useRecoilState(
        type === 'first' ? firstSelectedDuckAtom : secondSelectedDuckAtom,
    );
    const setModalOpenState = useSetRecoilState(
        type === 'first' ? firstSelectionModalOpenedAtom : secondSelectionModalOpenedAtom,
    );

    const footerParam = useMemo(
        () => ({
            text: <Trans i18nKey="breeding.select_duck_modal.card_button.title" />,
            onClick: () => setModalOpenState(true),
        }),
        [setModalOpenState],
    );

    useEffect(() => () => setSelectedDuck(null), [setSelectedDuck]);

    return (
        <>
            {selectedDuck ? (
                <Duck isAuth withoutLink params={selectedDuck} footer={footerParam} />
            ) : (
                <CardTemplate
                    isAuth
                    background="#444955"
                    cover={<img src="/ducks/hatched.svg" alt={`${type} fuck`} />}
                    footer={footerParam}
                />
            )}
            <DuckSelectionModal type={type} />
        </>
    );
};

export default DuckSelection;
