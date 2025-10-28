import caninesService from '$/services/api/canines/instance';
import eaglesService from '$/services/api/eagles';
import felinesService from '$/services/api/felines/instance';
import mutantsService from '$/services/api/mutants';
import turtlesService from '$/services/api/turtles';
import { AnimalType } from '$shared/types/animals';

export const ANIMAL_SERVICE_MAP = {
    [AnimalType.TURTLES]: turtlesService,
    [AnimalType.CANINES]: caninesService,
    [AnimalType.FELINES]: felinesService,
    [AnimalType.MUTANTS]: mutantsService,
    [AnimalType.EAGLES]: eaglesService,
};

export const ITEMS_PER_PAGE = 10;
export const SEARCH_DEBOUNCE_MS = 300;
export const ALL_TYPES_FILTER = 'all';
