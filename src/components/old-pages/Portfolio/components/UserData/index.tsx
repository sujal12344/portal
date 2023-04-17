import { FC } from 'react';

import MobileScrollerContainer from '$/components/common/MobileScrollerContainer';

import st from './UserData.module.scss';

interface Props {
    className?: string;
    farmName?: string;
    link?: string;
    nickname?: string;
    address: string | null;
}

const UserData: FC<Props> = ({ className, farmName, link, nickname, address }) => {
    const canShowMoreData = farmName && link && nickname;

    return (
        <MobileScrollerContainer className={className}>
            <div className={st.container}>
                <p className={st.title}>{canShowMoreData ? farmName : address}</p>

                {canShowMoreData && (
                    <a className={st.link} href={link} target="_blank" rel="noreferrer">
                        {nickname}
                    </a>
                )}
            </div>
        </MobileScrollerContainer>
    );
};

export default UserData;
