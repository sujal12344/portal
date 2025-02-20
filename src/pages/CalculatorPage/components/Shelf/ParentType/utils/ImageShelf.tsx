import turtleShadow from '$/assets/svg/turtles/turtle-shadow.svg';

const imageShelf = (t, shelf, animal) => {
    const defaultImage = shelf === 1 ? '/ducks/hatched.svg' : turtleShadow;
    const altText = shelf === 1 ? 'Duck' : 'Turtle';
    const style = shelf === 1 ? {} : { transform: 'scale(1.35)' };

    return <img src={animal?.animalDetails?.image || defaultImage} alt={altText} style={style} />;
};

export default imageShelf;
