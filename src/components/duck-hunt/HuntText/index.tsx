import { FC } from 'react';
import cn from 'classnames';

import Title, { IProps as TitleProps } from '$/components/common/Title';

import st from './HuntText.module.scss';

interface Props extends TitleProps {
    thin?: boolean;
    color?: 'yellow' | 'black' | 'blue' | 'white';
}

const HuntText: FC<Props> = ({ children, as = 'p', size = 'h1', color = 'yellow', thin, className }) => (
    <Title as={as} size={size} className={cn(st.title, st[size], st[`color-${color}`], { [st.thin]: thin }, className)}>
        {children}
    </Title>
);

export default HuntText;
