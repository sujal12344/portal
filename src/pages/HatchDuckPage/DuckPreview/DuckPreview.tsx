import { FC } from 'react';

import Title from '$/components/common/Title';

import st from './DuckPreview.module.scss';

interface Props {
    name: string;
    assetId: string;
    duckImg: any;
}

const DuckPreview: FC<Props> = ({ name, assetId, duckImg }) => (
    <div className={st.imageContainer}>
        <img className={st.duckImage} src={duckImg} alt={`${assetId}`} />

        <Title size="h2" className={st.title}>
            {name}
        </Title>
    </div>
);

export default DuckPreview;
