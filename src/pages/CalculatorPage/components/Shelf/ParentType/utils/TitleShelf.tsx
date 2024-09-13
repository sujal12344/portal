const titleShelf = (t, shelf, animal) => {
    if (shelf === 1) {
        return (
            <h4>
                {shelf === 1 && animal !== undefined && animal.duckDetails !== undefined
                    ? animal.duckDetails.name
                    : `${t('breeding_calculator.duck')} ${shelf}`}{' '}
            </h4>
        );
    }

    return (
        <h4>
            {shelf === 2 && animal !== undefined && animal.animalDetails !== undefined
                ? animal.animalDetails.name
                : `${t('breeding_calculator.turtle')} ${shelf}`}
        </h4>
    );
};

export default titleShelf;
