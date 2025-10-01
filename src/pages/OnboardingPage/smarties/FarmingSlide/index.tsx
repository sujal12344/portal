import { Trans } from 'react-i18next';
import TextBlock from '../../components/TextBlock';
import TwoPartsTemplate from '../../components/TwoPartsTemplate';
import Text from '$/components/common/Text';
import { AnimalType, IAnimalDetailsLocked } from '$shared/types/animals';
import { Animal } from '$/components/Cards';
import EmptyStakingItem from '$/components/Cards/EmptyStakingItem';
import st from './FarmingSlide.module.scss';
import ducksService from '$/services/api/ducks';

const defaultAnimalData: IAnimalDetailsLocked = {
    achievements: [],
    assetId: '',
    canBreed: true,
    connections: [],
    locks: [],
    name: 'DUCK-PPPPPPPP-GY',
    owner: '',
    rarity: 5,
    offspring: null,
    parents: [],
    issueNumber: 0,
    grownFrom: null,
    genotype: '',
    issueHeight: 0,
    createdAt: '',
    issuer: '',
    originTransactionId: '',
    type: 'DUCK',
    exists: true,
    farmingParams: { stakedBefore: false, estimatedFarmingPower: 100 },
};

const FarmingSlide = (): JSX.Element => {
    const imageUrl1 = ducksService.getImageByGenotype('PPPPPPPP');
    const imageUrl2 = ducksService.getImageByGenotype('PPPPPPPP', { onPerch: true, color: 'Y' });

    return (
        <TwoPartsTemplate
            columnContainer
            left={
                <TextBlock title={<Trans ns="OnboardingPage" i18nKey="slides.farming.title" />}>
                    <Text block as="span">
                        <Trans ns="OnboardingPage" i18nKey="slides.farming.text_1" />
                    </Text>
                    <br />
                    <Text block as="span">
                        <Trans ns="OnboardingPage" i18nKey="slides.farming.text_2" />
                    </Text>
                    <br />
                    <Text block as="span">
                        <Trans ns="OnboardingPage" i18nKey="slides.farming.text_3" />
                    </Text>
                </TextBlock>
            }
            right={
                <>
                    <div className={st.duckPlusPerch}>
                        <EmptyStakingItem animalType={AnimalType.DUCKS} color="Y" />
                        <Text block as="span" className={st.bigText}>
                            +
                        </Text>
                        <Animal
                            animalType={AnimalType.DUCKS}
                            imageUrl={imageUrl1}
                            params={defaultAnimalData}
                            withoutLink
                            buttonText="Select"
                        />
                        <Text block as="span" className={st.bigText}>
                            =
                        </Text>
                        <Animal
                            animalType={AnimalType.DUCKS}
                            imageUrl={imageUrl2}
                            params={{
                                ...defaultAnimalData,
                                onFarming: true,
                                farmingParams: { toClaim: 3.26e6 },
                                farmingPower: 100,
                            }}
                            withoutLink
                        />
                    </div>
                </>
            }
        />
    );
};

export default FarmingSlide;
