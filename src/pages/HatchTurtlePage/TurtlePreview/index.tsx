import { FC } from 'react';

import { TURTLE_COLORS } from '$shared/constants';

import Title from '$/components/common/Title';

import st from './TurtlePreview.module.scss';

interface Props {
    name: string;
    assetId: string;
    turtleImg: string;
}

const TurtlePreview: FC<Props> = ({ name, assetId, turtleImg }) => (
    <div className={st.imageContainer}>
        <img
            className={st.turtleImage}
            src={turtleImg}
            alt={`${assetId}`}
            style={{ backgroundColor: `#${TURTLE_COLORS[name[name.length - 1]]}` }}
        />

        <Title size="h2" className={st.title}>
            {name}
        </Title>
    </div>
);

export default TurtlePreview;
