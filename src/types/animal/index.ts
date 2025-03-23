import { ComponentProps, ReactElement, ReactNode, SyntheticEvent } from 'react';

import Button from '$/components/common/Button';
import caninesService from '$/services/api/canines';
import ducksService from '$/services/api/ducks';
import felinesService from '$/services/api/felines';
import mutantsService from '$/services/api/mutants';
import turtlesService from '$/services/api/turtles';
import eaglesService from '$/services/api/eagles';

export enum EAnimalTabs {
    MAIN = 'main',
    FARMING = 'farming',
    TRADE = 'trade',
    REBIRTH = 'rebirth',
    SEND = 'send',
    MAKE_A_BID = 'make-a-bid',
}

export type TAnimalCardFooter = {
    isAuth?: boolean;
    disabled?: boolean;
    hidden?: boolean;
    buttonClassName?: string;
    buttonSize?: ComponentProps<typeof Button>['size'];
    className?: string;
    secondButton?: {
        disabled?: boolean;
        text: string | ReactNode;
        to?: string;
        onClick?: () => void;
    };
    bottomButton?: {
        disabled?: boolean;
        text: string | ReactNode;
        to?: string;
        onClick?: () => void;
    };
    component?: ReactElement;
    text?: ReactNode;
    to?: string;
    onClick?: (event: SyntheticEvent) => void;
};

export type AllAnimalServices =
    | typeof ducksService
    | typeof turtlesService
    | typeof caninesService
    | typeof felinesService
    | typeof mutantsService
    | typeof eaglesService;
