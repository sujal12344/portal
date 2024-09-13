const MutantCoverContent = ({ image, title }: { image?: string; title?: string }): JSX.Element => (
    <img src={image} alt={`${title} mutant`} />
);

export default MutantCoverContent;
