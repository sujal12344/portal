import { FC, ReactNode } from 'react';

import BackLink from '$/components/common/BackLink';
import Title from '$/components/common/Title';

import st from './Header.module.scss';

interface IProps {
    className?: string;
    title?: ReactNode;
    titleClassName?: string;
}

const Header: FC<IProps> = ({ className, children, title, titleClassName }) => {
    const content = (
        <>
            {title && (
                <Title as="h2" size="h2" className={titleClassName}>
                    {title}
                </Title>
            )}

            {children}
        </>
    );

    const renderContent = () => {
        if (className) {
            return <div className={className}>{content}</div>;
        }

        return content;
    };

    return (
        <>
            <div className={st.backLinkContainer}>
                <BackLink />
            </div>

            {renderContent()}
        </>
    );
};

export default Header;
