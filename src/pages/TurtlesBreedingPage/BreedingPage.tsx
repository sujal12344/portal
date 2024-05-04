import React from 'react';
import cn from 'classnames';

import { ILastBlockHeader } from '$shared/types';

import useAuth from '$/hooks/useAuth';
import PageLoader from '$/components/common/PageLoader';
import ContentWrapper from '$/components/layout/ContentWrapper';
import { CardsContainer } from '$/components/Cards';
import useTurtlesForBreeding from '$/hooks/turtle/useTurtlesForBreeding';
import st from '$/pages/HatchTurtlePage/HatchTurtlePage.module.scss';
import { usePageData } from '$/pages/HatchTurtlePage/hooks';
import HatchingBreedingTurtle from '$/pages/TurtlesBreedingPage/HatchingBreedingTurtle';

import { useSelectedTurtles } from './hooks';
import NoTurtles from './smarties/NoTurtles';
import BreedButton from './smarties/BreedButton';
import Probability from './smarties/Probability';
import Header from './components/Header';
import classes from './BreedingPage.module.css';
import TurtleSelection from './smarties/DuckSelection/TurtleSelection';
import UniqueGenesTable from '../Calculator/components/UniqueGenesTable';

const BreedingPage = (): JSX.Element => {
    const { userAddress: address } = useAuth();
    const { data: userTurtles = [], isLoading } = useTurtlesForBreeding(address);
    const [firstTurtle, secondTurtle] = useSelectedTurtles();
    const { breedingTurtles = [], lastBlock = {}, updatePageData } = usePageData();

    if (isLoading) {
        return <PageLoader />;
    }
    const isNotEnoughTurtles = userTurtles.length < 2;
    if (isNotEnoughTurtles) {
        return (
            <>
                <NoTurtles />
                <div className={cn(st.block, st.hatchedDucksList)}>
                    {breedingTurtles.map((params) => (
                        <HatchingBreedingTurtle
                            key={params.txId}
                            updatePageData={updatePageData}
                            lastBlock={lastBlock as ILastBlockHeader}
                            turtle={params}
                        />
                    ))}
                </div>
            </>
        );
    }
    return (
        <ContentWrapper>
            <Header />
            <CardsContainer className={classes.turtlesCardWrapper}>
                <TurtleSelection type="first" />
                <TurtleSelection type="second" />
            </CardsContainer>
            <BreedButton />

            {firstTurtle && secondTurtle && (
                <section className={classes.breedingInfoContainer}>
                    <Probability firstTurtle={firstTurtle} secondTurtle={secondTurtle} />
                    <UniqueGenesTable genotypes={[firstTurtle.name, secondTurtle.name]} />
                </section>
            )}
            {Boolean(breedingTurtles.length) && (
                <div className={cn(st.block, st.hatchedDucksList)}>
                    {breedingTurtles.map((params) => (
                        <HatchingBreedingTurtle
                            key={params.txId}
                            updatePageData={updatePageData}
                            lastBlock={lastBlock as ILastBlockHeader}
                            turtle={params}
                        />
                    ))}
                </div>
            )}
        </ContentWrapper>
    );
};

export default BreedingPage;
