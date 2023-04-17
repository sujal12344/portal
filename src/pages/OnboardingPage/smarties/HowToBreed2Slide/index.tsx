import cn from 'classnames';

import duckElon from '$/assets/svg/ducks/elon.svg';
import duckDramaQueen from '$/assets/svg/ducks/drama-queen.svg';

import DuckScheme from '../../components/DuckScheme';
import DuckTag from '../../components/DuckTag';
import st from './HowToBreed2Slide.module.scss';

const HowToBreed2Slide = (): JSX.Element => (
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
                genotypeClassName={st.genotype}
                geneClassName={st.gene}
                tags={
                    <>
                        <DuckTag theme="light-green">4% Rarity</DuckTag>
                        <DuckTag theme="silver">Genesis</DuckTag>
                        <DuckTag theme="light-green">Can Breed</DuckTag>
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
                genotypeClassName={st.genotype}
                geneClassName={st.gene}
                tags={
                    <>
                        <DuckTag theme="light-green">4% Rarity</DuckTag>
                        <DuckTag theme="silver">Genesis</DuckTag>
                        <DuckTag theme="light-green">Can Breed</DuckTag>
                    </>
                }
            />

            <span className={cn(st.sign, st.hidden)}>=</span>

            <DuckScheme
                highlightName
                highlightGenotype
                genotype="DUCKLING"
                duckName="Duckling"
                className={cn(st.duck, st.hidden)}
                imgClassName={st.ducklingImg}
                nameClassName={st.ducklingName}
                geneClassName={st.gene}
                genotypeClassName={st.genotype}
            />
        </div>
    </div>
);

export default HowToBreed2Slide;
