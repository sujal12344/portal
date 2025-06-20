/* eslint-disable react/no-array-index-key */
import cn from 'classnames';
import { VFC } from 'react';
import { generatePath } from 'react-router';

import { IBonusses, IDuckDetailsLocked, IPets } from '$shared/types/ducks';

import HuntDuck from '$/components/Cards/HuntDuck';
import MobileScrollerContainer from '$/components/common/MobileScrollerContainer';
import { IMAGES_SERVICE_URL, ROUTES } from '$/constants';
import useGetPets from '$/hooks/hunt/useGetPets';
import { PETS_NAMES, Season } from '$/types/pets';
import IS_IN_SEASON from '$/utils/pets';

import ProfileBlock from '../DuckHuntProfile/components/ProfileBlock';
import ContentBlock from '../DuckPage/components/ContentBlock';
import st from './DuckHuntProfilePets.module.scss';
import { useTranslation } from 'react-i18next';
import useAuth from '$/hooks/useAuth';
import useUserPageNfts from '../PortfolioPage/hooks/useUserPageNfts';
import { AnimalType } from '$shared/types/animals';

interface IDucksWithPets extends IDuckDetailsLocked {
    pets: IBonusses;
}

const DuckHuntProfilePets: VFC = () => {
    const { data: pets }: { data?: IPets } = useGetPets();
    const { userAddress } = useAuth();
    const { data: ducks = [] } = useUserPageNfts(AnimalType.DUCKS, userAddress, { ducksWithHuntData: true });
    const { t } = useTranslation();

    const ducksWithPets: IDucksWithPets[] = (ducks as IDuckDetailsLocked[])
        .filter((duck) => duck.inHunt)
        .reduce((acc: any, duck) => {
            const petsForThisDuck = pets?.pets.find((pet) => pet.duckId === duck.assetId);
            const duckResponse = { ...duck, pets: {} };
            if (petsForThisDuck) {
                duckResponse.pets = petsForThisDuck;
                acc.push(duckResponse);
            }
            return acc;
        }, []);

    const totalRange = () =>
        ducksWithPets.reduce(
            (acc, duck) =>
                acc +
                (duck.pets.additionalRangePinguin ?? 0) +
                (duck.pets.additionalRangeSledge ?? 0) +
                (duck.pets.additionalRangeBunny ?? 0),
            0,
        );

    const petsSeason = pets?.pets.filter((pet) => pet.season);

    const nameSeason = (season: Season) => {
        switch (season) {
            case Season.SPRING:
                return 'Spring';
            case Season.SUMMER:
                return 'Summer';
            case Season.AUTUMN:
                return 'Autumn';
            case Season.WINTER:
                return 'Winter';
            default:
                return '';
        }
    };

    const seasonBonus = (name, pet) => {
        if (name === pet.pet) return pet.seasonBonus;
        return 0;
    };

    const increaseRopeSize = (): number => {
        let increase = 0;

        const selectedPets = new Set(pets?.pets.map((pet) => pet.pet));
        if (selectedPets.has('ART-LAMB') && selectedPets.has('ART-BUNNY')) {
            increase += 100;
        }

        return increase;
    };

    return (
        <main className={st.main}>
            <header className={st.headerTitle}>
                <h1>Hunt Profile Pets</h1>
            </header>

            <ProfileBlock fullWidth={ducks.length !== 0}>
                <div className={st.containerMain}>
                    <MobileScrollerContainer contentClassName={st.containerTable}>
                        <h2>Total Bonus</h2>
                        <table className={st.table}>
                            <thead>
                                <tr>
                                    <th className={cn(st.td, st.th)}>Additional Limit</th>
                                    <th className={cn(st.td, st.th)}>Additional Capacity</th>
                                    <th className={cn(st.td, st.th)}>Full Range</th>
                                    <th className={cn(st.td, st.th)}>Additional Steal</th>
                                    <th className={cn(st.td, st.th)}>Easter Egg Catch Bonus</th>
                                    <th className={cn(st.td, st.th)}>Increase Size of Rope</th>
                                </tr>
                            </thead>

                            <tbody className={cn(st.fetching)}>
                                <td className={st.td}>{pets?.bonusses.additionalLimit || 0}</td>
                                <td className={st.td}>{pets?.bonusses.additionalCapacity || 0}</td>
                                <td className={st.td}>{ducksWithPets.length ? totalRange() : 0}</td>
                                <td className={st.td}>{pets?.bonusses.additionalSteal || 0}</td>
                                <td className={st.td}>{pets?.bonusses.easterEggCatchBonus || 0}</td>
                                <td className={st.td}>{increaseRopeSize() || 0}</td>
                            </tbody>
                        </table>
                    </MobileScrollerContainer>

                    <MobileScrollerContainer contentClassName={st.cardsSection}>
                        <h2>Seasonal Pets</h2>
                        <div className={st.cards}>
                            {petsSeason?.map((pet, index) => {
                                const season = pet.season || 0;
                                const isActive = String(IS_IN_SEASON(new Date(), season)).toUpperCase();
                                return (
                                    <ContentBlock key={index} className={st.containerCards}>
                                        <div className={st.pets}>
                                            <img
                                                src={`${IMAGES_SERVICE_URL}/api/images/${pet.pet}.svg`}
                                                alt="pet.season"
                                            />
                                        </div>

                                        <div className={st.containerListSkills}>
                                            <header>
                                                <h3>Season: {nameSeason(season)}</h3>
                                            </header>
                                            <ul>
                                                <li>Name: {PETS_NAMES[pet.pet || '']}</li>
                                                <li>
                                                    Is Active: <span className={st[isActive]}>{isActive}</span>
                                                </li>
                                                {[
                                                    {
                                                        label: t('duck_hunt.pets.bonuses.additional_limit'),
                                                        value: pet.additionalLimit,
                                                    },
                                                    {
                                                        label: t('duck_hunt.pets.bonuses.additional_capacity'),
                                                        value: pet.additionalCapacity,
                                                    },
                                                    {
                                                        label: t('duck_hunt.pets.bonuses.additional_range_pinguin'),
                                                        value: pet.additionalRangePinguin,
                                                    },
                                                    {
                                                        label: t('duck_hunt.pets.bonuses.additional_range_sledge'),
                                                        value: seasonBonus('ART-SLEDGE', pet),
                                                    },
                                                    {
                                                        label: t('duck_hunt.pets.bonuses.additional_range_bunny'),
                                                        value: seasonBonus('ART-BUNNY', pet),
                                                    },
                                                    {
                                                        label: t('duck_hunt.pets.bonuses.additional_steal'),
                                                        value: pet.additionalSteal,
                                                    },
                                                    {
                                                        label: t('duck_hunt.pets.bonuses.easter_egg_catch_bonus'),
                                                        value: pet.easterEggCatchBonus,
                                                    },
                                                ]
                                                    .filter(({ value }) => value !== 0)
                                                    .map(({ label, value }) => (
                                                        <li key={label}>
                                                            {label}: {value}
                                                        </li>
                                                    ))}
                                            </ul>
                                        </div>
                                    </ContentBlock>
                                );
                            })}
                        </div>
                    </MobileScrollerContainer>

                    {Boolean(ducks.length) && (
                        <MobileScrollerContainer contentClassName={st.cardsSection}>
                            <h2>Ducks</h2>
                            <div className={st.cards}>
                                {ducksWithPets.map((duck, index) => (
                                    <ContentBlock className={st.containerCards} key={duck.assetId + index}>
                                        <HuntDuck
                                            isAuth
                                            withoutAuth
                                            withoutGeneration
                                            className={st.duck}
                                            disabled={false}
                                            params={duck}
                                            to={generatePath(ROUTES.HUNT_DUCK, { nftId: duck.assetId })}
                                        />
                                        <div className={st.containerListSkills}>
                                            <header>
                                                <h3>Pet Skills</h3>
                                            </header>
                                            <ul>
                                                {(() => {
                                                    const petBonuses = [
                                                        {
                                                            label: t('duck_hunt.pets.bonuses.additional_limit'),
                                                            value: duck.pets.additionalLimit,
                                                        },
                                                        {
                                                            label: t('duck_hunt.pets.bonuses.additional_capacity'),
                                                            value: duck.pets.additionalCapacity,
                                                        },
                                                        {
                                                            label: t('duck_hunt.pets.bonuses.additional_range_pinguin'),
                                                            value: duck.pets.additionalRangePinguin,
                                                        },
                                                        {
                                                            label: t('duck_hunt.pets.bonuses.additional_range_sledge'),
                                                            value: duck.pets.additionalRangeSledge,
                                                        },
                                                        {
                                                            label: t('duck_hunt.pets.bonuses.additional_steal'),
                                                            value: duck.pets.additionalSteal,
                                                        },
                                                        {
                                                            label: t('duck_hunt.pets.bonuses.easter_egg_catch_bonus'),
                                                            value: duck.pets.easterEggCatchBonus,
                                                        },
                                                    ];

                                                    if (petBonuses.every(({ value }) => value === 0)) {
                                                        return <li>{t('duck_hunt.pets.bonuses.no_bonus')}</li>;
                                                    }

                                                    return petBonuses
                                                        .filter(({ value }) => value !== 0)
                                                        .map(({ label, value }) => (
                                                            <li key={label}>
                                                                {label}: {value}
                                                            </li>
                                                        ));
                                                })()}
                                            </ul>
                                        </div>
                                    </ContentBlock>
                                ))}
                            </div>
                        </MobileScrollerContainer>
                    )}
                </div>
            </ProfileBlock>
        </main>
    );
};

export default DuckHuntProfilePets;
