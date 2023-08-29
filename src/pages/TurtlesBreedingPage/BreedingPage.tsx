import React from 'react';
import cn from 'classnames';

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
import DuckSelection from './smarties/DuckSelection';
import BreedButton from './smarties/BreedButton';
import Probability from './smarties/Probability';
import Header from './components/Header';
import classes from './BreedingPage.module.css';

const BreedingPage = (): JSX.Element => {
    const { userAddress: address } = useAuth();
    const { data: userTurtles = [], isLoading } = useTurtlesForBreeding(address);
    const [firstTurtle, secondTurtle] = useSelectedTurtles();
    const { breedingTurtles = [], lastBlock = {}, updatePageData } = usePageData();

    if (isLoading) {
        return <PageLoader />;
    }

    const isNotEnoughDucks = userTurtles.length < 2;

    if (isNotEnoughDucks) {
        return (
            <>
                <NoTurtles />
                <div className={cn(st.block, st.hatchedDucksList)}>
                    {breedingTurtles.map((params) => (
                        <HatchingBreedingTurtle
                            key={params.txId}
                            updatePageData={updatePageData}
                            lastBlock={lastBlock}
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

            <div className={classes.wrapper}>
                <CardsContainer className={classes.ducksCardWrapper}>
                    <DuckSelection type="first" />
                    <DuckSelection type="second" />
                </CardsContainer>
                <BreedButton updatePageData={updatePageData} />

                {firstTurtle && secondTurtle && <Probability firstTurtle={firstTurtle} secondTurtle={secondTurtle} />}
            </div>
            {Boolean(breedingTurtles.length) && (
                <div className={cn(st.block, st.hatchedDucksList)}>
                    {breedingTurtles.map((params) => (
                        <HatchingBreedingTurtle
                            key={params.txId}
                            updatePageData={updatePageData}
                            lastBlock={lastBlock}
                            turtle={params}
                        />
                    ))}
                </div>
            )}
        </ContentWrapper>
    );
};

export default BreedingPage;
