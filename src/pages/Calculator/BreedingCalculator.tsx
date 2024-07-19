import { useState } from 'react';

import ContentWrapper from '$/components/layout/ContentWrapper';

import Header from './components/Header';
import Shelf from './components/Shelf';
import { BreedingProvider } from './context';
import styles from './styles.module.scss';
import Breedability from './components/Breedability';
import UniqueGenesTable from './components/UniqueGenesTable';

const BreedingCalculator = (): JSX.Element => {
    const [genotypesInShelf, setGenotypesInShelf] = useState<string[]>([]);

    return (
        <BreedingProvider>
            <ContentWrapper>
                <Header />
                <section className={styles.calculatorContainer}>
                    <Shelf shelf={1} setShelf={setGenotypesInShelf} />
                    <Shelf shelf={2} setShelf={setGenotypesInShelf} />
                </section>
                {genotypesInShelf.length === 2 && genotypesInShelf[0] && (
                    <section className={styles.breedingInfoContainer}>
                        <Breedability genotypes={genotypesInShelf} />
                        <UniqueGenesTable genotypes={genotypesInShelf} />
                    </section>
                )}
            </ContentWrapper>
        </BreedingProvider>
    );
};

export default BreedingCalculator;
