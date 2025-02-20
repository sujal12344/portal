import StatsBar from '$/components/common/StatsBar';
import { ROUTES } from '$/constants';
import { useRouteParams } from '$/hooks/react-router';
import useFetchAccountBoosters from '$/hooks/users/useFetchAccountBoosters';
import { getBoosters } from '$/pages/PortfolioPage/utils/functions';
import BoosterItem from './BoosterItem';
import st from '../UserData.module.scss';
import FarmStatsItem from './FarmStatsItem';
import { useRecoilValue } from 'recoil';
import { nftsAtom } from '$/pages/PortfolioPage/utils/atoms';
import { getItems } from './config';
import { useLocation } from 'react-router';
import { PortfolioTabs } from '$/pages/PortfolioPage/utils/types';
import useTurtleStatsData from '$/pages/PortfolioPage/hooks/useTurtleStatsData';
import useTurtleFarmingStats from '$/pages/TurtlePage/hooks/useFarmingStats';
import { singularize } from '$shared/utils';

type Props = {
    userAddress: string;
};

const UserNftData = ({ userAddress }: Props): JSX.Element | null => {
    const { tab } = useRouteParams(ROUTES.NEW_FARM);
    const location = useLocation();
    const nftType = singularize(location.pathname.split('/')[3]).toUpperCase();
    const { data: accountBoosters } = useFetchAccountBoosters(userAddress || '');
    const { data: turtleData } = useTurtleStatsData(userAddress);
    const { data: availableToClaimTurtle = 0 } = useTurtleFarmingStats();
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const nfts = useRecoilValue(nftsAtom) as any;

    if (
        !tab ||
        nftType === PortfolioTabs.REBIRTH ||
        nftType === PortfolioTabs.SHAKEIT ||
        !turtleData ||
        !Array.isArray(nfts)
    )
        return null;

    return (
        <div>
            <StatsBar className={st.statsBar}>
                {getItems({ nfts, nftType, tab, turtleData, availableToClaimTurtle })
                    .filter(({ isVisible }) => isVisible)
                    .map(({ icon, value, tooltipText, title, tooltipValues }) => (
                        <FarmStatsItem
                            key={title}
                            className={st.icon}
                            icon={icon}
                            value={value}
                            tooltipText={tooltipText}
                            title={title}
                            nftType={nftType}
                            {...(tooltipValues && { tooltipValues })}
                        />
                    ))}
            </StatsBar>
            <StatsBar className={st.boosterBar}>
                {accountBoosters &&
                    getBoosters({ accountBoosters, tab })
                        .filter(({ isVisible }) => isVisible)
                        .map(({ icon, tooltipText, title, tooltipValues }) => (
                            <BoosterItem
                                key={title}
                                tooltipText={tooltipText}
                                title={title}
                                icon={icon}
                                {...(tooltipValues && { tooltipValues })}
                            />
                        ))}
            </StatsBar>
        </div>
    );
};
export default UserNftData;
