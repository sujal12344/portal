const titleShelf = (t, shelf, animal) => {
    const animalName = animal?.animalDetails?.name;
    const defaultName = shelf === 1 ? t('breeding_calculator.duck') : t('breeding_calculator.turtle');

    return <h4>{animalName || `${defaultName} ${shelf}`}</h4>;
};

export default titleShelf;
