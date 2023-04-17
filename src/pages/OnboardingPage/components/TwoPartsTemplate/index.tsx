import { ReactNode } from 'react';
import cn from 'classnames';

import st from './TwoPartsTemplate.module.scss';

interface Props {
    left: ReactNode;
    right: ReactNode;
    className?: string;
    leftClassName?: string;
    rightClassName?: string;
}

const TwoPartsTemplate = ({ left, right, className, leftClassName, rightClassName }: Props): JSX.Element => (
    <div className={cn(st.container, className)}>
        <div className={cn(st.half, st.left, leftClassName)}>{left}</div>

        <div className={cn(st.half, st.right, rightClassName)}>{right}</div>
    </div>
);

export default TwoPartsTemplate;
