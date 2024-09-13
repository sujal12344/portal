const TurtleCoverContent = ({ image, title }: { image?: string; title?: string }): JSX.Element => (
    <img src={image} alt={`${title} turtle`} />
);

export default TurtleCoverContent;
