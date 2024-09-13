import turtleShadow from '$/assets/svg/turtles/turtle-shadow.svg';

const imageShelf = (t, shelf, animal) => {
    if (shelf === 1) {
        return (
            <img
                src={
                    animal !== undefined && animal.duckDetails !== undefined
                        ? animal.duckDetails.image
                        : '/ducks/hatched.svg'
                }
                alt="Duck"
            />
        );
    }
    return (
        <img
            src={animal !== undefined && animal.animalDetails !== undefined ? animal.animalDetails.image : turtleShadow}
            alt="Turtle"
            style={{ transform: 'scale(1.35)' }}
        />
    );
};

export default imageShelf;
