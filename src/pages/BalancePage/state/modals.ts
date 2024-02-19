import { atomFamily } from 'recoil';

export const isStakeModalOpenAtom = atomFamily({
    key: 'balance.stake-modal.is-open',
    default: false,
});

export const isUnlockModalOpenAtom = atomFamily({
    key: 'balance.unlock-modal.is-open',
    default: false,
});

export const isPeteStakeModalOpenAtom = atomFamily({
    key: 'balance.pete-stake-modal.is-open',
    default: false,
});

export const isPeteStakeAtom = atomFamily({
    key: 'balance.pete-stake',
    default: false,
});

export const isPeteUnStakeAtom = atomFamily({
    key: 'balance.pete-unstake',
    default: false,
});
