import cn from 'classnames';
import { FC, MouseEvent, createRef, useState, useEffect } from 'react';

import st from './DuckSoundPlayer.module.scss';

interface DuckSoundPlayerProps {
    large?: boolean;
    audioSrc: string;
    className?: string;
}

const DuckSoundPlayer: FC<DuckSoundPlayerProps> = ({ large, className, audioSrc }) => {
    const audioRef = createRef<HTMLAudioElement>();
    const [isAudioPlaying, setIsAudioPlaying] = useState(false);

    useEffect(() => {
        if (audioRef.current && audioSrc.includes('WWWWZEUS')) {
            audioRef.current.volume = 0.15; // 15% of original sound
        }
    }, [audioRef, audioSrc]);

    const togglePlayAudio = (event: MouseEvent) => {
        event.preventDefault();
        event.stopPropagation();

        const { current: audio } = audioRef;

        if (!audio) {
            return;
        }

        if (isAudioPlaying) {
            audio.pause();
            audio.currentTime = 0;
            setIsAudioPlaying(false);
        } else {
            audio.play().then(() => setIsAudioPlaying(true));
        }
    };

    return (
        <div className={cn(st.player, { [st.playing]: isAudioPlaying, [st.large]: large }, className)}>
            <audio loop className={st.audio} ref={audioRef} src={audioSrc} />
            <button type="button" onClick={togglePlayAudio} className={st.play} />
            <div className={st.track} />
        </div>
    );
};

export default DuckSoundPlayer;
