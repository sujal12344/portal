import ducksService from '$/services/api/ducks';

import st from './AnimalListItem.module.css';
import { AnimalType } from '$shared/types/animals';
import turtlesService from '$/services/api/turtles';
import caninesService from '$/services/api/canines';
import felinesService from '$/services/api/felines';
import eaglesService from '$/services/api/eagles';

interface Props {
    animalType: AnimalType;
    caption: string;
    genotype?: string;
}

const AnimalListItem = ({ animalType, caption, genotype }: Props): JSX.Element => {
    const services = {
        [AnimalType.DUCKS]: ducksService,
        [AnimalType.TURTLES]: turtlesService,
        [AnimalType.CANINES]: caninesService,
        [AnimalType.FELINES]: felinesService,
        [AnimalType.EAGLES]: eaglesService,
    };
    const animalService = services[animalType];
    const imgSrc = animalService ? animalService.getImageByGenotype(genotype ?? caption) : '';

    return (
        <li className={st.item}>
            <figure className={st.figure}>
                <img src={imgSrc} alt={caption} className={st.img} />

                <figcaption className={st.name}>{caption}</figcaption>
                <figcaption>{genotype}</figcaption>
            </figure>
        </li>
    );
};

export default AnimalListItem;
