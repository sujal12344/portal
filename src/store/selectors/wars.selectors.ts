import { StateInterface } from '../interface';

function warsSelector({ wars }: StateInterface): StateInterface['wars'] {
    return wars;
}

export default warsSelector;
