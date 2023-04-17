export const setReferrerAddress = (referral: string): string => {
    localStorage.setItem('referrer', referral);

    return referral;
};

export const getReferrerAddress = (): string => {
    const referrer = localStorage.getItem('referrer');

    return referrer && referrer !== 'undefined' && referrer !== undefined ? referrer : '';
};
