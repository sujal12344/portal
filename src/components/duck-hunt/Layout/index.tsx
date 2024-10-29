import cn from 'classnames';
import { FC } from 'react';

import Container from '../Container';
import Header from '../Header';
import st from './Layout.module.scss';
import PageHeader from './PageHeader';

interface Props {
    title?: string;
    withHeader?: boolean;
    withPageHeader?: boolean;
    className?: string;
    color?: 'green' | 'blue' | 'black';
}

const Layout: FC<Props> = ({ children, title, withPageHeader, withHeader, className, color = '' }) => (
    <Container className={cn(st.container, st[color], className)}>
        {withHeader && <Header />}

        {withPageHeader && <PageHeader title={title} />}

        {children}
    </Container>
);

export default Layout;
