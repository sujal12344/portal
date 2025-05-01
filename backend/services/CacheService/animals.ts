import { get } from './common';

export const userHasAnimals = async (address: string) => get(`/v1/addresses/${address}/has-animals`);

export const getAllJackpots = async () => get('/v1/nfts/arkimals/jackpots');
