import dayjs from 'dayjs';
import * as fp from 'fingerpose';

import * as handPoseDetection from '@tensorflow-models/hand-pose-detection';
import * as tf from '@tensorflow/tfjs';
import * as tfn from '@tensorflow/tfjs-node';

import appConfigService from '../../AppConfigService';
import userRepository from '../../repository/user';
import type IGestureDetectionService from './inteface';

const gestures = [
    {
        gesture: 'victory',
        emoji: '✌️',
    },
    {
        gesture: 'thumbs_up',
        emoji: '👍',
    },
];

const generateGesture = async (address: string): Promise<{ gesture: string; emoji: string }> => {
    const { gesture, emoji } = gestures[Math.floor(Math.random() * gestures.length)];
    await userRepository.setGestureToVerify(address, gesture);
    return { gesture, emoji };
};

export class DetectionService implements IGestureDetectionService {
    private initializationPromise: Promise<void>;

    //eslint-disable-next-line @typescript-eslint/no-explicit-any
    detector: any;

    init = async (): Promise<void> => {
        if (!this.initializationPromise) {
            //eslint-disable-next-line no-async-promise-executor
            this.initializationPromise = new Promise(async (resolve) => {
                await tf.setBackend('cpu');
                const model = handPoseDetection.SupportedModels.MediaPipeHands;
                const detectorConfig = {
                    runtime: 'tfjs',
                    modelType: 'full',
                };
                //eslint-disable-next-line @typescript-eslint/no-explicit-any
                this.detector = await handPoseDetection.createDetector(model, detectorConfig as any);
                resolve();
            });
        }
        return this.initializationPromise;
    };

    async detectGesture(image): Promise<string> {
        await this.init();
        try {
            const buf = Buffer.from(image.replace(/^data:image\/\w+;base64,/, ''), 'base64');

            await tf.setBackend('tensorflow');
            const tfimage = tfn.node.decodeImage(buf);
            await tf.setBackend('cpu');

            const hand = await this.detector.estimateHands(tfimage);

            if (hand.length > 0) {
                const GE = new fp.GestureEstimator([fp.Gestures.VictoryGesture, fp.Gestures.ThumbsUpGesture]);
                const gesture = await GE.estimate(
                    hand[0].keypoints3D.map(({ x, y, z }) => [x, y, z]),
                    4,
                );
                if (gesture.gestures !== undefined && gesture.gestures.length > 0) {
                    const confidence = gesture.gestures.map((prediction) => prediction.score);
                    const maxConfidence = confidence.indexOf(Math.max.apply(null, confidence));
                    console.log(gesture.gestures[maxConfidence].name);

                    return gesture.gestures[maxConfidence].name;
                }
            }
        } catch (error) {
            console.log('error', error);
        }
        return null;
    }

    async checkLiveness(address: string): Promise<{ status: 'ok' | 'failed'; gesture?: string; emoji?: string }> {
        await this.init();
        const user = await userRepository.findUser(address);
        const livenessVerificationTime = await appConfigService.getLivenessVerificationTime();
        if (
            !user.livenessVerification ||
            dayjs().diff(user.livenessVerification?.lastVerifiedAt, 'hours') > livenessVerificationTime
        ) {
            let gestureToVerify = {
                gesture: null,
                emoji: null,
            };
            if (
                !user?.gestureToVerify?.gesture ||
                dayjs().diff(user.gestureToVerify.createdAt, 'hours') > livenessVerificationTime
            ) {
                gestureToVerify = await generateGesture(address);
            } else {
                gestureToVerify = gestures.find((g) => g.gesture === user.gestureToVerify.gesture);
            }
            return {
                status: 'failed',
                gesture: gestureToVerify.gesture,
                emoji: gestureToVerify.emoji,
            };
        }
        return {
            status: 'ok',
        };
    }

    public async verifyLiveness(
        address: string,
        screenshot: string,
        hadSalt: boolean,
    ): Promise<{ status: 'ok' | 'failed' }> {
        await this.init();
        if (!hadSalt) {
            return {
                status: 'failed',
            };
        }

        const user = await userRepository.findUser(address);
        const gesture = await this.detectGesture(screenshot);
        const livenessVerificationTime = await appConfigService.getLivenessVerificationTime();

        if (
            gesture &&
            user.gestureToVerify &&
            user.gestureToVerify.gesture === gesture &&
            dayjs(user.gestureToVerify.createdAt).diff(new Date(), 'hours') < livenessVerificationTime
        ) {
            await userRepository.setGestureToVerified(address, gesture);
            return {
                status: 'ok',
            };
        }
        return {
            status: 'failed',
        };
    }
}

export default DetectionService;
