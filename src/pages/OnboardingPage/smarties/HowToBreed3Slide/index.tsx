import { Trans } from 'react-i18next';
import { useEffect, useRef } from 'react';
import { useRecoilValue } from 'recoil';

import duckElon from '$/assets/svg/ducks/elon.svg';
import duckDramaQueen from '$/assets/svg/ducks/drama-queen.svg';
import duckling from '$/assets/svg/ducks/duckling.svg';
import useWindowSize from '$/hooks/useWindowSize';

import DuckScheme from '../../components/DuckScheme';
import DuckTag from '../../components/DuckTag';
import SlidesEnum from '../../constants';
import onboardingSliderActiveIndex from '../../state';
import st from './HowToBreed3Slide.module.scss';

const HowToBreed3Slide = (): JSX.Element => {
    const { isMobile } = useWindowSize();
    const activeIndex = useRecoilValue(onboardingSliderActiveIndex);
    const ducklingRef = useRef<HTMLDivElement>(null);

    useEffect(() => {
        if (isMobile && activeIndex === SlidesEnum.HOW_TO_BREED_3) {
            setTimeout(() => {
                ducklingRef.current?.scrollIntoView();
            }, 500);
        }
    }, [activeIndex, isMobile]);

    return (
        <div className={st.wrapper}>
            <div className={st.container}>
                <DuckScheme
                    highlightName
                    highlightGenotype
                    genotype="AAAAAAAA-GY"
                    duckName="Elon #00001"
                    imgSrc={duckElon}
                    className={st.duck}
                    imgClassName={st.img}
                    nameClassName={st.name}
                    geneClassName={st.gene}
                    genotypeClassName={st.genotype}
                    tags={
                        <>
                            <DuckTag theme="light-green">4% Rarity</DuckTag>
                            <DuckTag theme="silver">Genesis</DuckTag>
                            <DuckTag theme="red">Sterile</DuckTag>
                        </>
                    }
                />

                <span className={st.sign}>+</span>

                <DuckScheme
                    highlightName
                    highlightGenotype
                    genotype="KKKKKKKK-NY"
                    duckName="Drama Queen #00001"
                    imgSrc={duckDramaQueen}
                    className={st.duck}
                    imgClassName={st.img}
                    nameClassName={st.name}
                    geneClassName={st.gene}
                    genotypeClassName={st.genotype}
                    tags={
                        <>
                            <DuckTag theme="light-green">4% Rarity</DuckTag>
                            <DuckTag theme="silver">Genesis</DuckTag>
                            <div className={st.tooltipWrapper}>
                                <DuckTag theme="red">Sterile</DuckTag>

                                <div className={st.tooltip}>
                                    <Trans i18nKey="onboarding.slides.how_to_breed_3.text" />
                                </div>
                            </div>
                        </>
                    }
                />

                <span className={st.sign}>=</span>

                <DuckScheme
                    highlightName
                    highlightGenotype
                    genotype="DUCKLING"
                    duckName="Duckling"
                    ref={ducklingRef}
                    imgSrc={duckling}
                    className={st.duck}
                    imgClassName={st.ducklingImg}
                    nameClassName={st.ducklingName}
                    geneClassName={st.gene}
                    genotypeClassName={st.genotype}
                />
            </div>
        </div>
    );
};

export default HowToBreed3Slide;
