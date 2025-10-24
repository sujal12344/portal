import { ReactNode } from 'react';

import Icon from '$/components/common/Icon';

import st from './Page.module.scss';

const arrowLeftIcon = '/img/assets/sprite/full-arrow-left.svg';

interface Props {
    title?: ReactNode;
    goBack?: () => void;
    children: ReactNode;
}

const Page = ({ title, goBack, children }: Props): JSX.Element => (
    <>
        {title && (
            <div className={st.title}>
                {goBack && (
                    <button className={st.button} type="button" onClick={goBack}>
                        <Icon item={arrowLeftIcon} />
                    </button>
                )}

                <div>{title}</div>
            </div>
        )}

        {children}
    </>
);

export default Page;
