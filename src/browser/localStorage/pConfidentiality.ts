export const P_CONFIDENTIALITY = 'permissionless_confidentiality';

export const getPConfidentiality = (): boolean => Boolean(localStorage.getItem(P_CONFIDENTIALITY));
export const setPConfidentiality = (): void => {
    localStorage.setItem(P_CONFIDENTIALITY, 'true');
};
