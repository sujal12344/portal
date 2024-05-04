import { IDuckDetails } from '$shared/types';

import useAuth from '$/hooks/useAuth';
import useDucksForBreeding from '$/hooks/duck/useDucksForBreeding';
import PageLoader from '$/components/common/PageLoader';
import ContentWrapper from '$/components/layout/ContentWrapper';
import { CardsContainer } from '$/components/Cards';

import { useSelectedDucks } from './hooks';
import NoDucks from './smarties/NoDucks';
import DuckSelection from './smarties/DuckSelection';
import BreedButton from './smarties/BreedButton';
import Probability from './smarties/Probability';
import BornDucklingModal from './smarties/BornDucklingModal';
import Header from './components/Header';
import classes from './BreedingPage.module.css';
import UniqueGenesTable from '../Calculator/components/UniqueGenesTable';

const BreedingPage = (): JSX.Element => {
    const { userAddress: address } = useAuth();
    const { data: userDucks = [], isLoading } = useDucksForBreeding(address);
    const [firstDuck, secondDuck] = useSelectedDucks();

    if (isLoading) {
        return <PageLoader />;
    }

    const isNotEnoughDucks = userDucks.length < 2;

    if (isNotEnoughDucks) {
        return (
            <>
                <NoDucks />
                <BornDucklingModal />
            </>
        );
    }

    return (
        <>
            <ContentWrapper>
                <Header />
                <CardsContainer className={classes.ducksCardWrapper}>
                    <DuckSelection type="first" />
                    <DuckSelection type="second" />
                </CardsContainer>
                <BreedButton />

                {firstDuck && secondDuck && (
                    <section className={classes.breedingInfoContainer}>
                        <Probability
                            firstDuck={firstDuck as unknown as IDuckDetails}
                            secondDuck={secondDuck as unknown as IDuckDetails}
                        />
                        <UniqueGenesTable genotypes={[firstDuck.name, secondDuck.name]} />
                    </section>
                )}
            </ContentWrapper>
            <BornDucklingModal />
        </>
    );
};

export default BreedingPage;
