import { FC } from 'react';
import { Link } from 'react-router-dom';

import DuckCoverContent from '$/components/Cards/DuckV2/DuckCoverContent';
import { ROUTES } from '$/constants';
import { useDuckParams } from '$/hooks/duck';
import { EDuckTabs } from '$/types/duck';
import getUrl from '$/utils/getUrl';

import st from './YourRentedDucks.module.css';
import { ICachedMarketplaceDuckV2 } from '$shared/types/marketplaces';

interface IProps {
    duck: ICachedMarketplaceDuckV2;
}

const Duck: FC<IProps> = ({ duck }) => {
    const { duckDetails, genoType, fullColor } = useDuckParams(duck, { cacheTs: 0 }) || {};
    const { name: title, image } = duckDetails || {};
    const href = getUrl(ROUTES.DUCK, { nftId: duck.assetId, tab: EDuckTabs.MAIN });

    return (
        <Link to={href} className={st.link}>
            <div key={duck.assetId} className={st.gridItem} style={{ background: `#${fullColor}` }}>
                <DuckCoverContent genoType={genoType} image={image} title={title} />
            </div>
        </Link>
    );
};

export default Duck;
