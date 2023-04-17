import { atomFamily } from 'recoil';

export const isStakeModalOpenAtom = atomFamily({
    key: 'balance.stake-modal.is-open',
    default: false,
});

export const isUnlockModalOpenAtom = atomFamily({
    key: 'balance.unlock-modal.is-open',
    default: false,
});
