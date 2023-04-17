import { atom } from 'recoil';

export const arSceneOpenedAtom = atom({
    key: 'duck-hunt.ar-scene.is-visible',
    default: false,
});

export const arSceneCanCaptureAtom = atom({
    key: 'duck-hunt.ar-scene.can-capture',
    default: false,
});
