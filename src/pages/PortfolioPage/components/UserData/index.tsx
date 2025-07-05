import UserInfo from './UserInfo';
import UserNftData from './UserNftData';
import st from './UserData.module.scss';
import useWindowSize from '$/hooks/useWindowSize';
import cn from 'classnames';

type Props = {
    address: string;
};

const UserData = ({ address }: Props): JSX.Element => {
    const { isDesktop } = useWindowSize();
    return (
        <div className={cn(st.mainContainer, { [st.mainContainerMobile]: !isDesktop })}>
            <UserInfo userAddress={address} />
            <UserNftData userAddress={address} />
        </div>
    );
};

export default UserData;
