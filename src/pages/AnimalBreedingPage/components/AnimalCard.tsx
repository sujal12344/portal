import { ANIMAL_PROPERTIES, DUCK_COLORS, TURTLE_COLORS } from '$shared/constants';
import { isBirthdayEvent } from '$shared/domain/events';
import { AnimalColorsProps, AnimalType, IAnimalsParamsFromGenotype } from '$shared/types/animals';
import { singularize } from '$shared/utils';

import { Card } from '$/components/Cards/Card';
import AnimalTags from '$/components/animal/AnimalTags';
import Title from '$/components/common/Title';
import { getFPColor, getRarityColor } from '$/components/old-pages/Portfolio/misc';
import st from '../AnimalBreedingPage.module.scss';
import useAnimalParamsV2 from '$/hooks/animals/useAnimalParamsV2';
import { hasFarmingPower } from '$/components/Cards/Animal/typeGuards';
import { ITurtleDetailsLocked } from '$shared/types/turtles';
import { ANIMAL_PREFIXES } from '$shared/enums';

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
    const animalProps =
        (ANIMAL_PROPERTIES.find(
            ({ animalType: type }) => singularize(path).toUpperCase() === type,
        ) as AnimalColorsProps) ?? mutantsCardsColors(shelf);

    const { data } =
        useAnimalParamsV2(
            { assetId: animal.assetId, name: animal.name, connections: animal.connections, locks: animal.locks },
            animalProps.animalType ?? AnimalType.MUTANTS,
            shelf,
        ) || {};

    let farmingPower = 0;

    if (animal.type !== ANIMAL_PREFIXES.TURTLE) {
        const fpParams = animal;
        if (hasFarmingPower(fpParams)) {
            farmingPower = fpParams?.farmingPower;
        } else {
            farmingPower = fpParams.farmingParams?.estimatedFarmingPower || 0;
        }
    } else {
        farmingPower = (animal as ITurtleDetailsLocked).basePower; // turtle always have basePower stored.
    }

    const tagsParams = {
        assetId: animal.assetId,
        animalNumber: animal?.issueNumber,
        bgColor: data?.bgColor,
        generationName: data?.generationName,
        generationNumber: data?.generationNumber,
        name: animal.name,
        rarity: animal.rarity,
        rarityColor: getRarityColor(animal.rarity),
        farmingPower,
        farmingColor: getFPColor(animal?.farmingPower),
        canBreed: animal?.canBreed,
        stakedBefore: Boolean(animal?.basePower),
    };

    const bg = data?.color
        ? `#${path === 'mutants' ? mutantsCardsColors(shelf).colors[data.color] : animalProps.colors[data.color]}`
        : '';

    const buttonText = { text: text ?? 'Select' };

    return (
        <Card
            isPageWithNoParams
            background={bg}
            className={st.animalCard}
            cover={<img src={data?.animalDetails?.image} alt={animal.name} loading="lazy" />}
            footer={buttonText}
            {...(selectAnimal && {
                onClick: () => selectAnimal(animal),
            })}
        >
            <Title as="h3" size="h2" className={st.title}>
                {data?.animalDetails?.name}
            </Title>
            <AnimalTags data={tagsParams} className={st.tags} />
        </Card>
    );
};

export default AnimalCard;
