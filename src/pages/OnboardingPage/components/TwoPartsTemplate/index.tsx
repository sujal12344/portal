import cn from 'classnames';
import { ReactNode } from 'react';

import st from './TwoPartsTemplate.module.scss';

interface Props {
    left: ReactNode;
    right: ReactNode;
    className?: string;
    leftClassName?: string;
    rightClassName?: string;
    columnContainer?: boolean;
}

const TwoPartsTemplate = ({
    left,
    right,
    className,
    leftClassName,
    rightClassName,
    columnContainer,
}: Props): JSX.Element => (
    <div className={cn(st.container, className, { [st.columnContainer]: columnContainer })}>
        <div className={cn(st.half, st.left, leftClassName)}>{left}</div>

        <div className={cn(st.half, st.right, rightClassName)}>{right}</div>
    </div>
);

export default TwoPartsTemplate;
