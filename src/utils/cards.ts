import { API_URL } from '$/constants';

// eslint-disable-next-line import/prefer-default-export
export const getPerchUrl = (color: string): string => `${API_URL}/v1/perches/${color}.svg`;
