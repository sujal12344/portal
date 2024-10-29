import aaaaaaaaImg from './assets/aaaaaaaa.svg';
import aaaabbbbImg from './assets/aaaabbbb.svg';
import bbbbbbbbImg from './assets/bbbbbbbb.svg';
import iiiiiiiiImg from './assets/iiiiiiii.svg';
import kaaabibiImg from './assets/kaaabibi.svg';
import kkkkiiiiImg from './assets/kkkkiiii.svg';
import kkkkkkkkImg from './assets/kkkkkkkk.svg';
import plusImg from './assets/plus.svg';

export const images = {
    aaaaaaaa: aaaaaaaaImg,
    bbbbbbbb: bbbbbbbbImg,
    aaaabbbb: aaaabbbbImg,
    iiiiiiii: iiiiiiiiImg,
    kkkkkkkk: kkkkkkkkImg,
    kkkkiiii: kkkkiiiiImg,
    kaaabibi: kaaabibiImg,
    plus: plusImg,
};

const defaultState = {
    aaaaaaaa: { position: 'toLeft', show: false },
    bbbbbbbb: { position: 'toRight', show: false },
    aaaabbbb: { position: 'toCenter', show: false },
    kkkkkkkk: { position: 'toLeft', show: false },
    iiiiiiii: { position: 'toRight', show: false },
    kkkkiiii: { position: 'toCenter', show: false },
    kaaabibi: { position: 'toCenter', show: false },
    plus: { position: 'toCenter', show: false },
};

export const steps = [
    {
        ducks: {
            ...defaultState,
            aaaaaaaa: { position: 'toLeft', show: true },
            bbbbbbbb: { position: 'toRight', show: true },
            plus: { position: 'toCenter', show: true },
        },
        timeout: 2000,
    },
    {
        ducks: {
            ...defaultState,
            aaaaaaaa: { position: 'toCenter', show: false },
            bbbbbbbb: { position: 'toCenter', show: false },
            aaaabbbb: { position: 'toCenter', show: true },
            plus: { position: 'toCenter', show: false },
        },
        timeout: 2000,
    },
    {
        ducks: {
            ...defaultState,
            aaaabbbb: { position: 'toLeft', show: false },
        },
        timeout: 2000,
    },
    {
        ducks: {
            ...defaultState,
            kkkkkkkk: { position: 'toLeft', show: true },
            iiiiiiii: { position: 'toRight', show: true },
            plus: { position: 'toCenter', show: true },
        },
        timeout: 2000,
    },
    {
        ducks: {
            ...defaultState,
            kkkkkkkk: { position: 'toCenter', show: false },
            iiiiiiii: { position: 'toCenter', show: false },
            kkkkiiii: { position: 'toCenter', show: true },
            aaaabbbb: { position: 'toLeft', show: false },
            plus: { position: 'toCenter', show: false },
        },
        timeout: 2000,
    },
    {
        ducks: {
            ...defaultState,
            aaaabbbb: { position: 'toLeft', show: true },
            kkkkiiii: { position: 'toRight', show: true },
            plus: { position: 'toCenter', show: true },
        },
        timeout: 2000,
    },
    {
        ducks: {
            ...defaultState,
            aaaabbbb: { position: 'toCenter', show: false },
            kkkkiiii: { position: 'toCenter', show: false },
            kaaabibi: { position: 'toCenter', show: true },
            plus: { position: 'toCenter', show: false },
        },
        timeout: 2000,
    },
    {
        ducks: defaultState,
        timeout: 2000,
    },
];
