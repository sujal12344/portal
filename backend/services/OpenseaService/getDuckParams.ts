/* eslint-disable camelcase */

import { APP_URL } from '../../constants';
import ducksService from '../DucksService';

type OpenseaNftStatAttribute = {
    trait_type: string;
    display_type: 'number';
    value: number;
    max_value?: number;
};
type OpenseaNftBoostAttribute = {
    trait_type: string;
    display_type: 'boost_number' | 'boost_percentage';
    value: number;
    max_value?: number;
};
type OpenseaNftRankingAttribute = {
    trait_type: string;
    value: number;
    max_value?: number;
};
type OpenseaNftDateAttribute = {
    display_type: 'date';
    trait_type: string;
    value: timestamp;
};
type OpenseaNftPropertyAttribute = {
    trait_type?: string;
    value: string;
};

type OpenseaNftAttribute =
    | OpenseaNftStatAttribute
    | OpenseaNftBoostAttribute
    | OpenseaNftRankingAttribute
    | OpenseaNftDateAttribute
    | OpenseaNftPropertyAttribute;

interface OpenseaNftParams {
    name: string;
    description: string;
    image: string;
    image_data?: string;
    external_url: string;
    attributes?: OpenseaNftAttribute[];
    background_color: string;
    animation_url?: string;
    youtube_url?: string;
}

const makeStatAttribute = ({
    name,
    value,
    max_value,
}: {
    name?: string;
    value: number;
    max_value?: number;
}): OpenseaNftStatAttribute => ({
    trait_type: name,
    display_type: 'number',
    value,
    max_value,
});

const makeRankingAttribute = ({
    name,
    max_value,
    value,
}: {
    name: string;
    value: number;
    max_value?: number;
}): OpenseaNftRankingAttribute => ({
    trait_type: name,
    value,
    max_value,
});

const makeDateAttribute = ({ name, value }: { name: string; value: timestamp }): OpenseaNftDateAttribute => ({
    trait_type: name,
    display_type: 'date',
    value,
});

const makePropertyAttribute = ({ name, value }: { name?: string; value: string }): OpenseaNftPropertyAttribute => ({
    trait_type: name,
    value,
});

const ACHIEVEMENT_NAME = {
    'pioneer': 'Pioneer',
    'lasttrain': 'Last Train',
    '1000waves': 'Billionaire Boys Club',
    'total100': 'Anniversary duck',
    'color100': 'Colored anniversary',
    'multigen': 'High five!',
    'destroyer': 'Rarity destroyer',
    'onestep': 'One step from Jackpot',
    'guard': 'DNA Guard',
    'first': 'THE FIRST DUCK EVER',
    'genotype1': 'Primus inter pares',
    'generation1': 'Generation opener',
    'xmasrage': 'Born on X-mas',
    'grownup': 'Raised from duckling',
    'valentine': 'Born on Valentine 2022',
    'halloween': 'Born on Halloween 2024',
};

const getDuckParams = async (duckId: string): Promise<OpenseaNftParams> => {
    const duck = await ducksService.getOneDuckDetails(duckId);
    const {
        name: fullGenotype,
        assetId,
        achievements: { a: achievements, n: positionNumber },
        rarity,
        canBreed,
        eggProduction,
        issueTimestamp,
        toClaim,
    } = duck;
    const {
        genoType,
        fullColor,
        generation,
        duckDetails: { name, image },
        generationName,
        generationNumber,
    } = ducksService.getDuckParametersFromGenotype(fullGenotype, { assetId });

    const farmingPower = parseFloat(eggProduction);
    const fertility = canBreed ? 'Fertile' : 'Sterile';
    const generationString = generation === 'J' ? generationName : `${generationName} (${generationNumber})`;
    const duckRarity = generation === 'J' ? 100 : rarity;
    const num = positionNumber ? `#${positionNumber}` : 'N/A';
    const toClaimAmount = toClaim ? (toClaim / 100).toFixed(4) : undefined;
    const generatedAmountString = toClaimAmount ? `Current amount of generated reward: ${toClaimAmount} EGG` : '';

    const description = `
Number: ${num}  
Genes: ${genoType}  
Generation: ${generationString}  
Rarity: ${duckRarity}%  
Fertility: ${fertility}  ${
        achievements.length > 0
            ? `
Achievements: ${achievements.map((achievement) => ACHIEVEMENT_NAME[achievement]).join(', ')}  `
            : ''
    }
Farming power: ${farmingPower} EGG/mo  
  
***  
Ducks are unique NFTs and the main characters of the Waves Ducks Metaverse. They are collectibles and a source of rewards. Each duck has a set of genes determining its rarity, farming power, and abilities within the Metaverse’s worlds. Acquire, develop and monetize your duck characters in different ways or get started free to receive real rewards in multiple play-and-earn modes.  
  
***  
Ducks on the collection get automatically staked and generate a reward in Waves Ducks EGGs for the future buyer, which can be claimed after bringing it back to Waves Blockchain.  
  
${generatedAmountString}  
  
***  
To see the full description or send the duck back to Waves Blockchain go to https://wavesducks.com/duck/${assetId}`.trim();

    return {
        name,
        background_color: fullColor,
        external_url: `${APP_URL}/duck/${assetId}`,
        image,
        description,
        attributes: [
            makeRankingAttribute({ name: 'Rarity', value: duckRarity, max_value: 100 }),
            makeStatAttribute({ name: 'EGG production per month', value: farmingPower }),
            makePropertyAttribute({ name: 'Number', value: num }),
            makePropertyAttribute({ name: 'Fertility', value: fertility }),
            makePropertyAttribute({ name: 'Generation', value: generationString }),
            makePropertyAttribute({ name: 'Genotype', value: genoType }),
            makeDateAttribute({ name: 'Birthday', value: issueTimestamp }),
            ...achievements.map((achievement) =>
                makePropertyAttribute({ name: 'Achievement', value: ACHIEVEMENT_NAME[achievement] }),
            ),
        ],
    };
};

export default getDuckParams;
