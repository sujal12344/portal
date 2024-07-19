import { API_URL } from '$/constants';

// eslint-disable-next-line import/prefer-default-export
export const getPerchUrl = (color: string): string => `${API_URL}/v1/perches/${color}.svg`;
export const getVPerchUrl = (): string => `${API_URL}/v1/vperches/P.svg`;
export const getBeachUrl = (color: string): string => `${API_URL}/v1/beaches/${color}.svg`;
export const getDockingUrl = (color: string): string => `${API_URL}/v1/dockings/${color}.svg`;
export const getMutariumUrl = (color: string): string => `${API_URL}/v1/mutariums/${color}.svg`;
