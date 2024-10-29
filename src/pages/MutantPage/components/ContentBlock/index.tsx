import cn from 'classnames';
import { FC } from 'react';

import Text from '$/components/common/Text';

import st from './ContentBlock.module.scss';

interface IProps {
    small?: boolean;
    noPadding?: boolean;
    center?: boolean;
    className?: string;
    id?: string;
}

const ContentBlock: FC<IProps> = ({ small, center, children, className, id, noPadding }) => (
    <Text
        as="div"
        size="default"
        id={id}
        className={cn(st.contentBlock, { [st.noPadding]: noPadding }, className)}
        {...(small && { size: 'small' })}
        {...(center && { align: 'center' })}
    >
        {children}
    </Text>
);

export default ContentBlock;
