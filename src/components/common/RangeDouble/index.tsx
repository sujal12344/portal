import cn from 'classnames';

import useEffectiveCallback from '$/hooks/useEffectiveCallback';

import st from './RangeDouble.module.scss';

interface IProps {
    disabled?: boolean;
    min?: number;
    max?: number;
    step?: number;
    valueFrom: number;
    valueTo: number;
    className?: string;
    onChange: ({ from, to, change }) => void;
    onChangeCompleted?: ({ from, to, change }) => void;
}

const RangeDouble = ({
    disabled,
    min = 0,
    max = 100,
    step = 1,
    valueFrom,
    valueTo,
    className,
    onChange,
    onChangeCompleted = () => {},
}: IProps): JSX.Element => {
    const inputProps = { disabled, type: 'range', className: st.input, min, max, step };
    const rangePosition = {
        left: `${((valueFrom - min) / (max - min)) * 100}%`,
        right: `${100 - ((valueTo - min) / (max - min)) * 100}%`,
    };

    const handleFromChange = useEffectiveCallback(({ currentTarget: { value } }) => {
        onChange({ from: Math.min(Number(value), valueTo - 1), to: valueTo, change: 'from' });
    });

    const handleToChange = useEffectiveCallback(({ currentTarget: { value } }) => {
        onChange({ from: valueFrom, to: Math.max(Number(value), valueFrom + 1), change: 'to' });
    });

    const handleToMouseUp = useEffectiveCallback(({ currentTarget: { value } }) => {
        onChangeCompleted({ from: valueFrom, to: Math.max(Number(value), valueFrom + 1), change: 'to' });
    });

    const handleFromMouseUp = useEffectiveCallback(({ currentTarget: { value } }) => {
        onChangeCompleted({ from: Math.min(Number(value), valueTo - 1), to: valueTo, change: 'from' });
    });

    return (
        <div className={cn(st.rangeDouble, 'xmas-rangeDouble', className)}>
            <input {...inputProps} value={valueFrom} onChange={handleFromChange} onMouseUp={handleFromMouseUp} />
            <input {...inputProps} value={valueTo} onChange={handleToChange} onMouseUp={handleToMouseUp} />
            <span className={st.range} style={rangePosition} />
        </div>
    );
};

export default RangeDouble;
