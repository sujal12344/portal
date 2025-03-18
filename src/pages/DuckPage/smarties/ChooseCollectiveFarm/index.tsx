import cn from 'classnames';
import { FC, useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import IsolatedScroll from 'react-isolated-scroll';
import { useParams } from 'react-router-dom';

import icoArrow from '$/assets/svg/arrow.svg';
import Spinner from '$/components/common/Spinner';
import Text from '$/components/common/Text';
import Title from '$/components/common/Title';
import { useDuckAtWarsDetails } from '$/hooks/duck';
import { TFarmsWithStats, useCollectiveFarmsWithStats } from '$/hooks/farms';
import { useToggleOpen } from '$/hooks/useToggleOpen';
import { separateThousands } from '$/utils/formatNumber';
import useDuckDetailsV2 from '$/hooks/duck/useDuckDetailsV2';

import { getCurrentFarmData } from '../../config';
import st from './ChooseCollectiveFarm.module.scss';

interface IProps {
    darkTheme?: boolean;
    className?: string;
    currentFarm: TFarmsWithStats | undefined;
    setCurrentFarm: (newFarm: TFarmsWithStats) => void;
}

const ChooseCollectiveFarm: FC<IProps> = ({ darkTheme, className, currentFarm, setCurrentFarm }) => {
    const { nftId } = useParams<{ nftId: string }>();

    const { t } = useTranslation();

    const { isOpen, setOpen } = useToggleOpen();

    const { isLoading, farmsWithStats } = useCollectiveFarmsWithStats();
    const { data: duck } = useDuckDetailsV2(nftId || '');
    const { data: warsDetails } = useDuckAtWarsDetails(duck?.assetId || '');

    const { farmContract = '' } = warsDetails || {};

    const {
        cover: currentCover,
        apy: currentApy,
        title: currentTitle,
        warsStatistics: { ducksCount: currentDucksCount = 0, players: currentPlayers = 0 } = {},
    } = currentFarm || {};

    useEffect(() => {
        if (farmsWithStats.length) {
            setCurrentFarm(getCurrentFarmData(farmsWithStats, farmContract) || farmsWithStats[0]);
        }
    }, [farmContract, farmsWithStats, setCurrentFarm]);

    if (isLoading) {
        return (
            <div className={st.loading}>
                <Spinner />
            </div>
        );
    }

    if (!farmsWithStats.length) {
        return null;
    }

    return (
        <div className={cn({ [st.opened]: isOpen, [st.darkTheme]: darkTheme }, className)}>
            <button type="button" className={st.button} onClick={() => setOpen(!isOpen)}>
                <img className={st.img} src={currentCover} alt={currentTitle} />

                <Text align="left" className={st.buttonContent}>
                    <Title as="span" size="h3" className={st.title}>
                        {currentTitle}
                    </Title>

                    <Text transparent block size="small" className={st.text}>
                        {t('duckpage.wars_tab.collective_farm.farm_statistics', {
                            players: separateThousands(currentPlayers),
                            ducks: separateThousands(currentDucksCount),
                            apy: currentApy?.toFixed(0),
                        })}
                    </Text>
                </Text>

                <img src={icoArrow} alt="" className={st.icoArrow} />
            </button>

            <IsolatedScroll className={st.farms}>
                {farmsWithStats.map((item) => {
                    const { cover, contract, apy, title, warsStatistics: { ducksCount, players } = {} } = item;

                    return (
                        <button
                            type="button"
                            key={contract}
                            className={st.farmBtn}
                            onClick={() => {
                                setCurrentFarm(item);
                                setOpen(false);
                            }}
                        >
                            <img src={cover} alt="" className={st.img} />

                            <Text align="left" className={st.buttonContent}>
                                <Title as="span" size="h4" className={st.title}>
                                    {title}
                                </Title>

                                <Text transparent block size="small" className={st.text}>
                                    {t('duckpage.wars_tab.collective_farm.farm_statistics', {
                                        players: separateThousands(players),
                                        ducks: separateThousands(ducksCount),
                                        apy: apy?.toFixed(0),
                                    })}
                                </Text>
                            </Text>
                        </button>
                    );
                })}
            </IsolatedScroll>
        </div>
    );
};

export default ChooseCollectiveFarm;
