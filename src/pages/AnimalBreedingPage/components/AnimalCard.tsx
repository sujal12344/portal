import { DUCK_COLORS, TURTLE_COLORS, ANIMAL_PROPERTIES } from '$shared/constants';
import { isBirthdayEvent } from '$shared/domain/events';
import { AnimalColorsProps, AnimalType } from '$shared/types/animals';
import { singularize } from '$shared/utils';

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
    shelf?: number;
};

const mutantsCardsColors = (shelf: number | undefined) =>
    shelf === 1 ? { colors: DUCK_COLORS } : { colors: TURTLE_COLORS };

const AnimalCard = ({ animal, path, selectAnimal, text, shelf }: AnimalCardProps): JSX.Element => {
    const { data } = useFetchOneAnimalDetails(path, animal.assetId, shelf);
    const house = useDucksHouseTags(animal);

    const animalProps =
        (ANIMAL_PROPERTIES.find(
            ({ animalType: type }) => singularize(path).toUpperCase() === type,
        ) as AnimalColorsProps) ?? mutantsCardsColors(shelf);

    const {
        bgColor,
        color = '',
        animalDetails,
        generationName,
        generationNumber,
    } = useAnimalParams(
        { assetId: animal.assetId, name: animal.name },
        animalProps.animalType ?? AnimalType.MUTANTS,
        shelf,
    ) || {};

    const tagsParams = {
        assetId: animal.assetId,
        bgColor,
        animalNumber: data?.issueNumber,
        generationName,
        generationNumber,
        name: animal.name,
        rarity: animal.oldRarity ?? animal.rarity,
        rarityColor: getRarityColor(animal.rarity),
        farmingPower:
            data?.farmingPower ||
            data?.farmingParams?.estimatedFarmingPower ||
            ((path === 'turtles' || (path === 'mutants' && shelf === 2)) && data?.basePower) ||
            0,
        farmingColor: getFPColor(data?.farmingPower),
        canBreed: data?.canBreed,
        houseType: house ?? null,
        stakedBefore: Boolean(data?.basePower),
    };

    const bg = isBirthdayEvent()
        ? `center/cover/url("/${path}/birthday-bg/${color}.svg")`
        : `#${path === 'mutants' ? mutantsCardsColors(shelf).colors[color] : animalProps.colors[color]}`;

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
