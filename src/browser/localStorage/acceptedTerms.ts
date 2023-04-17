export const ACCEPTED_TERMS = 'terms';

export const getAcceptedTerms = (): string[] => localStorage.getItem(ACCEPTED_TERMS)?.split(',') || [];
export const setAcceptedTerms = (values: string[]): void => localStorage.setItem(ACCEPTED_TERMS, values.join(','));
