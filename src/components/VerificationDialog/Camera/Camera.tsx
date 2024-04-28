import { useRef, useEffect } from 'react';
import { useTranslation } from 'react-i18next';

import { attempt, sleep } from '$shared/utils';

import useEffectiveCallback from '$/hooks/useEffectiveCallback';
import Button from '$/components/common/Button';
import { showErrorMessage } from '$/services/utils';

import classes from './Camera.module.css';

const Camera = ({ onConfirm, loading }: { loading: boolean; onConfirm: (image: string) => void }): JSX.Element => {
    const videoElement = useRef<HTMLVideoElement>(null);
    const rootElement = useRef<HTMLDivElement | null>(null);
    const currentStream = useRef<MediaStream | null>(null);
    const { t } = useTranslation();

    const getBoundaries = (): DOMRect | null => rootElement?.current?.getBoundingClientRect() as DOMRect;

    const play = useEffectiveCallback(async (): Promise<void> => {
        currentStream?.current?.getVideoTracks()[0].stop();

        if (!navigator.mediaDevices?.getUserMedia) {
            throw new Error('Webcam is not supported');
        }

        try {
            currentStream.current = await navigator.mediaDevices.getUserMedia({
                audio: false,
                video: {
                    ...getBoundaries(),
                    facingMode: 'user',
                },
            });

            await attempt(async () => currentStream.current, {
                interAttemptsSleepTime: 1000,
                isResultSatisfies: (stream) => !!stream?.active,
            });
        } catch (e) {
            const error = e as Error;
            if (error.name === 'OverconstrainedError') {
                throw new Error('Device does not support camera');
            }
            if (error.name === 'AbortError') {
                throw new Error('You have aborted camera');
            }
            if (error.name === 'NotAllowedError') {
                throw new Error('Access to the camera is required');
            }

            throw new Error(error.message);
        }

        await sleep(300);

        if (videoElement.current) {
            videoElement.current.srcObject = currentStream.current;
        }

        await videoElement?.current?.play();
    });

    useEffect(() => {
        play().catch((e) => showErrorMessage(t, e.message, e));
    }, [play, t]);

    const takeSnapshot = (video) => {
        const width = video.offsetWidth;
        const height = video.offsetHeight;
        const canvas = document.createElement('canvas');
        canvas.width = width;
        canvas.height = height;
        const context = canvas.getContext('2d');
        if (context) {
            context.drawImage(video, 0, 0, width, height);
        }

        return canvas.toDataURL('image/jpeg', 0.2);
    };

    const onConfirmPress = useEffectiveCallback(() => {
        const image = takeSnapshot(videoElement.current);
        onConfirm(image);
    });

    return (
        <div ref={rootElement} className={classes.root}>
            <video className={classes.webcam} ref={videoElement} muted autoPlay playsInline />
            <div className={classes.button}>
                <Button disabled={loading} onClick={onConfirmPress}>
                    {loading ? 'Checking...' : 'Take a photo'}
                </Button>
            </div>
        </div>
    );
};

export default Camera;
