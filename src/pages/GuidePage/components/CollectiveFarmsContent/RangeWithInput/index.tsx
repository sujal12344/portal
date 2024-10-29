import { Dispatch, FC, SetStateAction, SyntheticEvent, useCallback, useMemo } from 'react';

import eggIcon from '$/assets/svg/egg.svg';
import InputWithIcon, { getComputedWidth } from '$/components/common/InputWithIcon';
import Range from '$/components/common/Range';
import useRangeWithInput from '$/hooks/useRangeWithInput';
import { formatCurrency } from '$/services/utils';

import st from './RangeWithInput.module.scss';

const ONE_SYMBOL_WIDTH = 20;

interface Props {
    eggPrice: number;
    count: number;
    setCount: Dispatch<SetStateAction<number>>;
}

const RangeWithInput: FC<Props> = ({ count, setCount, eggPrice }) => {
    const { rangeRef, inputRef, onRangeChange, onInputChange } = useRangeWithInput();

    const handleCommonChange = useCallback(
        (e: SyntheticEvent<HTMLInputElement>) => {
            setCount(Number(e.currentTarget.value));

            if (inputRef.current) {
                inputRef.current.style.width = getComputedWidth(e.currentTarget.value.length, ONE_SYMBOL_WIDTH);
            }
        },
        [inputRef, setCount],
    );

    const handleRangeChange = useCallback(
        (e: SyntheticEvent<HTMLInputElement>) => {
            onRangeChange(e);
            handleCommonChange(e);
        },
        [handleCommonChange, onRangeChange],
    );

    const handleInputChange = useCallback(
        (e: SyntheticEvent<HTMLInputElement>) => {
            onInputChange(e);
            handleCommonChange(e);
        },
        [handleCommonChange, onInputChange],
    );

    const dollars = useMemo(
        () => <span className={st.dollars}>{formatCurrency(eggPrice * count)}</span>,
        [eggPrice, count],
    );

    return (
        <div className={st.container}>
            <InputWithIcon
                min={0}
                step={0.01}
                max={100}
                className={st.input}
                iconClassName={st.icon}
                iconSrc={eggIcon}
                value={count}
                ref={inputRef}
                onChange={handleInputChange}
                endElement={dollars}
                symbolWidth={ONE_SYMBOL_WIDTH}
            />

            <Range min={0} step={0.01} max={100} ref={rangeRef} value={count} onChange={handleRangeChange} />
        </div>
    );
};

export default RangeWithInput;
