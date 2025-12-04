import { ComponentProps, ReactElement, ReactNode, SyntheticEvent } from 'react';

import Button from '$/components/common/Button';
import caninesService from '$/services/api/canines';
import ducksService from '$/services/api/ducks';
import felinesService from '$/services/api/felines';
import mutantsService from '$/services/api/mutants';
import turtlesService from '$/services/api/turtles';
import eaglesService from '$/services/api/eagles';
import incubatorService from '$/services/api/incubator';
import turtlesBreedingService from '$/services/api/turtles-breeding';
import canineBreedingService from '$/services/api/canines-breeding';
import felineBreedingService from '$/services/api/feline-breeding';
import eagleBreedingService from '$/services/api/eagles-breeding';
import bullsBreedingService from '$/services/api/bulls-breeding';
import mutantsBreedingService from '$/services/api/mutants-breeding';
import turtlesIncubatorService from '$/services/api/turtles-incubator';
import caninesIncubatorService from '$/services/api/canines-incubator';
import felinesIncubatorService from '$/services/api/felines-incubator';
import eaglesIncubatorService from '$/services/api/eagles-incubator';
import bullsIncubatorService from '$/services/api/bulls-incubator';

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
    withoutAuth?: boolean;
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
    rebirthButton?: {
        text: string | ReactNode;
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

export type AllAnimalIncubatorServices =
    | typeof incubatorService
    | typeof turtlesIncubatorService
    | typeof caninesIncubatorService
    | typeof felinesIncubatorService
    | typeof eaglesIncubatorService
    | typeof bullsIncubatorService;

export type AllAnimalBreedingServices =
    | typeof ducksService
    | typeof turtlesBreedingService
    | typeof canineBreedingService
    | typeof felineBreedingService
    | typeof eagleBreedingService
    | typeof bullsBreedingService
    | typeof mutantsBreedingService;
