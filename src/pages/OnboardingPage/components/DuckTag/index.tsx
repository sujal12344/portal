import cn from 'classnames';
import { ComponentProps } from 'react';

import Tag from '$/components/common/Tag';

import st from './DuckTag.module.scss';

interface Props extends ComponentProps<typeof Tag> {
    transparent?: boolean;
}

const DuckTag = ({ transparent, className, ...tagProps }: Props): JSX.Element => (
    <Tag className={cn(className, { [st.transparent]: transparent })} {...tagProps} />
);

export default DuckTag;
