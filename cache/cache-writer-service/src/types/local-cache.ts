import caninesRepository from '../repositories/canine';
import ducksRepository from '../repositories/ducks';
import felinesRepository from '../repositories/feline';
import mutantsRepository from '../repositories/mutants';
import turtlesRepository from '../repositories/turtles';

export type LocalCacheAnimal = {
    assetId: string;
    issueHeight: number;
    issuer: string;
    name: string;
    createdAt: Date;
    color: string;
    generation: string;
    genesTemplate: string;
    issueNumber: number;
    parents: string[];
    grownFrom?: string;
};

export type LocalCacheDuckling = {
    assetId: string;
    issueHeight: number;
    issueNumber: number;
    grownFrom?: string;
    createdAt: Date;
    grownByTx: string;
};

export type LocalCacheTurtle = {
    assetId: string;
    issueHeight: number;
    issuer: string;
    name: string;
    createdAt: Date;
    color: string;
    generation: string;
    genesTemplate: string;
    issueNumber: number;
    parents: string[];
};

export type AchievementsPermissions = {
    first: boolean;
    total100: boolean;
    xmasrage: boolean;
    valentine: boolean;
    hween: boolean;
    grownup: boolean;
    onestep: boolean;
    color100: boolean;
    pioneer: boolean;
    lasttrain: boolean;
    waves1000: boolean;
    guard: boolean;
    destroyer: boolean;
    genotype1: boolean;
    generation1: boolean;
    multigen: boolean;
    millesimal: boolean;
};

export type AnimalsRepository =
    | typeof ducksRepository
    | typeof turtlesRepository
    | typeof caninesRepository
    | typeof felinesRepository
    | typeof mutantsRepository;
