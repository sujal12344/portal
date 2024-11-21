import { CardTitle } from 'reactstrap';
import { TFunction } from 'react-i18next';

import { Card } from '$/components/Cards/Card';

import st from './styles.module.css';

type Props = {
    code: string;
    url: string;
    title: string;
    onClick: (any) => Promise<void>;
    t: TFunction<'translation', undefined>;
};

const HweraseArtefactCard = ({ code, url, title, onClick, t }: Props): JSX.Element => (
    <Card
        isAuth
        className={st.cardContainer}
        cover={<img src={url} alt={code} />}
        onClick={onClick}
        footer={{ text: t('cosmetic.select') }}
    >
        <CardTitle className={st.cardTitle}>{title}</CardTitle>
    </Card>
);

export default HweraseArtefactCard;
