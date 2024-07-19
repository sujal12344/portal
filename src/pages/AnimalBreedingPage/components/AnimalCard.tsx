import { CANINE_COLORS, DUCK_COLORS, FELINE_COLORS, TURTLE_COLORS } from '$shared/constants';
import { isBirthdayEvent } from '$shared/domain/events';
import { AnimalType } from '$shared/types/animals';

import { Card } from '$/components/Cards/Card';
import useAnimalParams from '$/hooks/animals/useAnimalParams';
import Title from '$/components/common/Title';
import { getFPColor, getRarityColor } from '$/components/old-pages/Portfolio/misc';
import AnimalTags from '$/components/animal/AnimalTags';

import st from '../AnimalBreedingPage.module.scss';
import useFetchOneAnimalDetails from '../utils/useFetchOneAnimalDetails';
import useDucksHouseTags from '../utils/useDucksHouseTags';

type AnimalCardProps = {
    animal;
    path: string;
    selectAnimal: (animal) => void | (() => void);
    text?: string;
};

const AnimalCard = ({ animal, path, selectAnimal, text }: AnimalCardProps): JSX.Element => {
    let animalColors: { [key: string]: string };
    let animalType: AnimalType;
    const { data } = useFetchOneAnimalDetails(path, animal.assetId);
    const house = useDucksHouseTags(animal);

    switch (true) {
        case path === 'ducks':
            animalColors = DUCK_COLORS;
            animalType = AnimalType.DUCKS;
            break;
        case path === 'turtles':
            animalColors = TURTLE_COLORS;
            animalType = AnimalType.TURTLES;
            break;
        case path === 'canines':
            animalColors = CANINE_COLORS;
            animalType = AnimalType.CANINES;
            break;
        case path === 'felines':
            animalColors = FELINE_COLORS;
            animalType = AnimalType.FELINES;
            break;
        default:
            animalType = AnimalType.DUCKS;
            animalColors = DUCK_COLORS;
    }

    const {
        bgColor,
        color = '',
        animalDetails,
        generationName,
        generationNumber,
    } = useAnimalParams({ assetId: animal.assetId, name: animal.name }, animalType) || {};
    const tagsParams = {
        assetId: animal.assetId,
        bgColor,
        animalNumber: data?.issueNumber,
        generationName,
        generationNumber,
        name: animal.name,
        rarity: animal.rarity,
        rarityColor: getRarityColor(animal.rarity),
        farmingPower: data?.farmingPower || data?.farmingParams?.farmingPower || 0,
        farmingColor: getFPColor(data?.farmingPower),
        canBreed: data?.canBreed,
        houseType: house ?? null,
    };

    const bg = isBirthdayEvent()
        ? `center / cover url("/${path}/birthday-bg/${color}.svg")`
        : `#${animalColors[color]}`;

    const buttonText = { text: text ?? 'Select' };

    return (
        <Card
            isPageWithNoParams
            background={bg}
            className={st.animalCard}
            cover={<img src={animalDetails?.image} alt={animal.name} loading="lazy" />}
            footer={buttonText}
            {...(selectAnimal && {
                onClick: () => selectAnimal(animal),
            })}
        >
            <Title as="h3" size="h2" className={st.title}>
                {animalDetails?.name}
            </Title>
            <AnimalTags data={tagsParams} className={st.tags} />
        </Card>
    );
};

export default AnimalCard;
