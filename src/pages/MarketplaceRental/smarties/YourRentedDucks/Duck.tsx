import { FC } from 'react';
import { Link } from 'react-router-dom';

import { ICachedMarketplaceDuck } from '$shared/types';

import { useDuckParams } from '$/hooks/duck';
import getUrl from '$/utils/getUrl';
import { ROUTES } from '$/constants';
import { EDuckTabs } from '$/types/duck';
import DuckCoverContent from '$/components/Cards/Duck/DuckCoverContent';

import st from './YourRentedDucks.module.css';

interface IProps {
    duck: ICachedMarketplaceDuck;
}

const Duck: FC<IProps> = ({ duck }) => {
    const { duckDetails, genoType } = useDuckParams(duck, { cacheTs: 0 }) || {};
    const { name: title, image } = duckDetails || {};
    const href = getUrl(ROUTES.DUCK, { nftId: duck.assetId, tab: EDuckTabs.MAIN });

    return (
        <Link to={href} className={st.link}>
            <div key={duck.assetId} className={st.gridItem}>
                <DuckCoverContent genoType={genoType} image={image} title={title} />
            </div>
        </Link>
    );
};

export default Duck;
