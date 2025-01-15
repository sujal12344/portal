import { CacheApi } from '$shared/types';
import { get } from './common';

export const userHasAnimals = async (address: string) => get(`/v1/addresses/${address}/has-animals`);
