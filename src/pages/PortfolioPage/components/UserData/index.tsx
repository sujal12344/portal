import UserInfo from './UserInfo';
import UserNftData from './UserNftData';
import st from './UserData.module.scss';
import useWindowSize from '$/hooks/useWindowSize';
import cn from 'classnames';

type Props = {
    userAddress: string;
};

const UserData = ({ userAddress }: Props): JSX.Element => {
    const { isDesktop } = useWindowSize();
    return (
        <div className={cn(st.mainContainer, { [st.mainContainerMobile]: !isDesktop })}>
            <UserInfo userAddress={userAddress} />
            <UserNftData userAddress={userAddress} />
        </div>
    );
};

export default UserData;
