import caninesRepository from '../repositories/canine';
import ducksRepository from '../repositories/ducks';
import eaglesRepository from '../repositories/eagles';
import felinesRepository from '../repositories/feline';
import turtlesRepository from '../repositories/turtles';

type ClassesRepository =
    | typeof ducksRepository
    | typeof turtlesRepository
    | typeof caninesRepository
    | typeof felinesRepository
    | typeof eaglesRepository;

export default ClassesRepository;
