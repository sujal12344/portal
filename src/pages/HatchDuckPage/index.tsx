import { FC, useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';

import { Duckling } from '$shared/types';
import { HatchDuckLinks } from '$shared/utils/links';

import babyDuckService from '$/services/api/baby-duck';
import useAuth from '$/hooks/useAuth';
import { DucklingCard } from '$/components/Cards';

import HatchingDuck from './components/HatchingDuck';
import { usePageData } from './hooks';
import { cardsData } from './config';
import BuyDuckling from './BuyDuckling';
import HatchPage from '../HatchPage';
import st from '../HatchPage/HatchPage.module.scss';

const HatchDuckPage: FC = () => {
    const { hatchingDucks = [], lastBlock = {}, updatePageData } = usePageData();
    const { userAddress } = useAuth();
    const [babyDucks, setBabyDucks] = useState([] as Duckling[]);
    const { t } = useTranslation();

    const links = [
        {
            title: 'hatch_duck.links.about_ducks.title',
            url: HatchDuckLinks.AboutDucks,
        },
        {
            title: 'hatch_duck.links.get_strong_duck.title',
            url: 'hatch_duck.links.get_strong_duck.link',
        },
        {
            title: 'hatch_duckling.full_guide',
            url: 'guide.grow_link',
        },
    ];

    const introductionTexts = () => (
        <>
            <p className={st.text}>{t('hatch_duck.p2_white')}</p>
            <p className={st.text}>
                <ol className={st.list}>
                    <li className={st.item}>{t('hatch_duckling.steps.1')}</li>
                    <li className={st.item}>{t('hatch_duckling.steps.2')}</li>
                    <li className={st.item}>{t('hatch_duckling.steps.3')}</li>
                </ol>
            </p>
        </>
    );

    const getBabies = async () => {
        try {
            const { data: babyDucks } = await babyDuckService.fetchBabyDucksForAddress(userAddress);
            const mostGrowthBabies = babyDucks
                .filter((baby) => baby.feedNeeded === 100)
                .sort((a, b) => b.level - a.level)
                .slice(0, 4);
            setBabyDucks(mostGrowthBabies);
        } catch (error) {
            console.error('Error fetching baby ducks:', error);
        }
    };

    useEffect(() => {
        getBabies();
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, []);

    return (
        <HatchPage
            Texts={introductionTexts}
            links={links}
            Buttons={BuyDuckling}
            cardsData={cardsData}
            hatchingAnimals={hatchingDucks}
            HatchingElement={HatchingDuck}
            lastBlock={lastBlock}
            updatePageData={updatePageData}
            babies={babyDucks}
            BabyCard={DucklingCard}
        />
    );
};

export default HatchDuckPage;
