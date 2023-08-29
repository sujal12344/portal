import { FC } from 'react';

import Title from '$/components/common/Title';

import st from './TurtlePreview.module.scss';

interface Props {
    name: string;
    assetId: string;
    turtleImg: any;
}

const TurtlePreview: FC<Props> = ({ name, assetId, turtleImg }) => (
    <div className={st.imageContainer}>
        <img className={st.turtleImage} src={turtleImg} alt={`${assetId}`} />

        <Title size="h2" className={st.title}>
            {name}
        </Title>
    </div>
);

export default TurtlePreview;
