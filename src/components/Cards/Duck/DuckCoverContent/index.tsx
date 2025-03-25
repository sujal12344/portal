import DuckSoundPlayer from '$/components/duck/DuckSoundPlayer';
import classes from './DuckCoverContent.module.scss';

const DuckCoverContent = ({
    genoType,
    image,
    title,
}: {
    genoType?: string;
    image?: string;
    title?: string;
}): JSX.Element => {
    if (genoType === 'WWWWWZOE') {
        return <video src="/static/duck/zoe.mp4" muted autoPlay loop />;
    }

    if (genoType === 'WWWWZEUS') {
        <DuckSoundPlayer large audioSrc="/audio/WWWWZEUS.mp3" />;
    }

    if (genoType === 'WWWWLUCK') {
        return (
            <div className={classes.pokras}>
                <img src={image} alt={`${title} duck`} />
            </div>
        );
    }

    return <img src={image} alt={`${title} duck`} />;
};

export default DuckCoverContent;
