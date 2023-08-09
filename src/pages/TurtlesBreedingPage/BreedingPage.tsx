import React from 'react';

import useAuth from '$/hooks/useAuth';
import PageLoader from '$/components/common/PageLoader';
import ContentWrapper from '$/components/layout/ContentWrapper';
import { CardsContainer } from '$/components/Cards';
import useTurtlesForBreeding from '$/hooks/turtle/useTurtlesForBreeding';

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

    if (isLoading) {
        return <PageLoader />;
    }

    const isNotEnoughDucks = userTurtles.length < 2;

    if (isNotEnoughDucks) {
        return <NoTurtles />;
    }

    return (
        <ContentWrapper>
            <Header />

            <div className={classes.wrapper}>
                <CardsContainer className={classes.ducksCardWrapper}>
                    <DuckSelection type="first" />
                    <DuckSelection type="second" />
                </CardsContainer>
                <BreedButton />

                {firstTurtle && secondTurtle && <Probability firstTurtle={firstTurtle} secondTurtle={secondTurtle} />}
            </div>
        </ContentWrapper>
    );
};

export default BreedingPage;
