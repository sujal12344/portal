import { useTranslation } from 'react-i18next';
import { ANIMAL_PROPERTIES, ANIMAL_TYPE_BY_PREFIX } from '$shared/constants';
import { AnimalColorsProps, AnimalType, IAnimalDetailsV2 } from '$shared/types/animals';

import { Card } from '$/components/Cards/Card';
import AnimalTags from '$/components/animal/AnimalTags';
import Title from '$/components/common/Title';
import { getFPColor, getRarityColor } from '$/components/old-pages/Portfolio/misc';
import st from '../AnimalBreedingPage.module.scss';
import useAnimalParamsV2 from '$/hooks/animals/useAnimalParamsV2';
import { hasFarmingPower } from '$/components/Cards/Animal/typeGuards';
import { ITurtleDetailsV2 } from '$shared/types/turtles';
import { ANIMAL_PREFIXES } from '$shared/enums';
import { IDuckDetailsV2 } from '$shared/types/ducks';
import cn from 'classnames';

type AnimalWithFarmingParams = IDuckDetailsV2 | IAnimalDetailsV2;

type AnimalCardProps = {
    animal: IAnimalDetailsV2 | IDuckDetailsV2 | ITurtleDetailsV2;
    selectAnimal: (animal) => void | (() => void);
    text?: string;
};

const AnimalCard = ({ animal, selectAnimal, text }: AnimalCardProps): JSX.Element => {
    const { t } = useTranslation('AnimalBreedingPage');
    const animalProps = ANIMAL_PROPERTIES.find(
        ({ animalType: type }) => ANIMAL_TYPE_BY_PREFIX[animal.type] === type,
    ) as AnimalColorsProps;

    const { data } =
        useAnimalParamsV2(
            { assetId: animal.assetId, name: animal.name, connections: animal.connections, locks: animal.locks },
            animalProps?.animalType ?? AnimalType.MUTANTS,
        ) || {};

    let farmingPower = 0;
    const fpParams = animal;
    if (hasFarmingPower(fpParams)) {
        farmingPower = fpParams?.farmingPower;
    } else {
        farmingPower = (fpParams as AnimalWithFarmingParams).farmingParams?.estimatedFarmingPower || 0;
    }

    let rarity;
    let rarityColor;
    let farmingColor = getFPColor();

    if (animal.type !== ANIMAL_PREFIXES.TURTLE) {
        const animalProps = animal as AnimalWithFarmingParams;
        rarity = animalProps.rarity;
        rarityColor = getRarityColor(animalProps.rarity);
        farmingColor = getFPColor(animalProps?.farmingPower);
    }

    const tagsParams = {
        assetId: animal.assetId,
        animalNumber: animal?.issueNumber,
        bgColor: data?.bgColor,
        generationName: data?.generationName,
        generationNumber: data?.generationNumber,
        name: animal.name,
        rarity,
        rarityColor,
        farmingPower,
        farmingColor,
        canBreed: animal?.canBreed,
        stakedBefore: Boolean(animal?.basePower),
    };

    const bg = data?.color ? `#${animalProps.colors[data.color]}` : '';

    const buttonText = { text: text ?? t('components.animal_card.select') };

    return (
        <Card
            isPageWithNoParams
            background={bg}
            className={cn(st.animalCard, { [st.whiteText]: animalProps.animalType === AnimalType.EAGLES })}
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
