import { FC } from 'react';

import { DUCK_COLORS } from '$shared/constants';

import Title from '$/components/common/Title';

import st from './DuckPreview.module.scss';

interface Props {
    name: string;
    assetId: string;
    duckImg: string;
}

const DuckPreview: FC<Props> = ({ name, assetId, duckImg }) => (
    <div className={st.imageContainer}>
        <img
            className={st.duckImage}
            src={duckImg}
            alt={`${assetId}`}
            style={{ backgroundColor: `#${DUCK_COLORS[name[name.length - 1]]}` }}
        />

        <Title size="h2" className={st.title}>
            {name}
        </Title>
    </div>
);

export default DuckPreview;
