import { ReactNode } from 'react';

import arrowLeftIcon from '$/assets/sprite/full-arrow-left.svg';
import Icon from '$/components/common/Icon';

import st from './Page.module.scss';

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
