/* eslint-disable @typescript-eslint/no-explicit-any */
import cn from 'classnames';
import React, { ComponentType } from 'react';
import { connect } from 'react-redux';
import { generatePath, Redirect, useParams } from 'react-router-dom';
import { Trans, withTranslation } from 'react-i18next';
import { Alert, Button, Modal, ModalBody, ModalFooter, ModalHeader } from 'reactstrap';
import { bindActionCreators } from 'redux';

import { ITEM_GROUP, WEARABLE_ITEM_GROUP } from '$shared/constants';
import { getAddress } from '$shared/domain/constants';
import { isBredDuckling } from '$shared/domain/ducklings';
import { isAddress } from '$shared/domain/guards';
import type { Duckling, IArtefact } from '$shared/types';
import { AnimalCalls, AnimalType, IAnimalDetailsLocked } from '$shared/types/animals';
import { IDuckDetailsLocked, IDuckDetailsV2 } from '$shared/types/ducks';
import { IMutantDetailsLocked, IMutantDetailsV2 } from '$shared/types/mutants';
import { ITurtleDetailsLocked } from '$shared/types/turtles';
import { pluralize, singularize } from '$shared/utils';

import {
    AbstractArtefact,
    Animal,
    ArGlasses,
    Artefact,
    CardsContainer,
    DucklingCard,
    EmptyBeach,
    EmptyPerch,
    FreeMantle,
    LootBox,
    RebirthGates,
    Turtle,
} from '$/components/Cards';
import DuckV2 from '$/components/Cards/DuckV2';
import EmptyMutarium from '$/components/Cards/EmptyMutarium';
import EmptyStakingItem from '$/components/Cards/EmptyStakingItem';
import Mutant from '$/components/Cards/Mutant';
import PeteCard from '$/components/Cards/PeteCard/PeteCard';
import ShakeItGates from '$/components/Cards/ShakeItGates';
import WelcomeView from '$/components/WelcomeView';
import MobileScrollerContainer from '$/components/common/MobileScrollerContainer';
import Preloader from '$/components/common/Preloader';
import ContentWrapper from '$/components/layout/ContentWrapper';
import ROUTES from '$/constants/routes';
import useOracleStaticValue from '$/hooks/oracle/useOracleStaticValue';
import useAuth from '$/hooks/useAuth';
import artefactService from '$/services/api/artefact';
import babyDuckService from '$/services/api/baby-duck';
import caninesService from '$/services/api/canines';
import caninesFarmingService from '$/services/api/canines-farming/instance';
import duckHuntService from '$/services/api/duck-hunt';
import ducksService from '$/services/api/ducks';
import farmingService from '$/services/api/farming';
import felinesService from '$/services/api/felines';
import felinesFarmingService from '$/services/api/felines-farming/instance';
import mutantsService from '$/services/api/mutants';
import mutantsFarmingService from '$/services/api/mutants-farming';
import peteService from '$/services/api/pete';
import rebirthService from '$/services/api/rebirth';
import rebirthCanineService from '$/services/api/rebirth-canine';
import rebirthFelineService from '$/services/api/rebirth-feline';
import rebirthTurtleService from '$/services/api/rebirth-turtle';
import shakeItService from '$/services/api/shakeIt';
import transactionService from '$/services/api/transaction';
import turtlesService from '$/services/api/turtles';
import turtlesFarmingService from '$/services/api/turtles-farming';
import veggFarmingService from '$/services/api/vegg-farming';
import warsService from '$/services/api/wars';
import { apiService } from '$/services/apiService';
import { authService } from '$/services/authentication';
import { showErrorMessage, showSuccessMessage } from '$/services/utils';
import * as actions from '$/store/actions/actions';
import { EDuckTabs } from '$/types/duck';
import { indexBy, not, prop } from '$/utils/functional';
import getUrl from '$/utils/getUrl';

import CollapsablePagination from '../../common/CollapsablePagination';
import type { ICommonPageProps, ICommonPageState } from '../common.types';
import './Portfolio.scss';
import ArtefactOpenModal from './components/ArtefactOpenModal';
import { BuyPerchPage } from './components/BuyPerchPage';
import Filters from './components/Filters';
import SelectArtefactForArtefactModal from './components/Modals/ArtefactModal/SelectArtefactForArtefactModal';
import SelectDuckForArtefactModal from './components/Modals/DuckModal/SelectDuckForArtefactModal';
import TopBar from './components/TopBar';
import { getTriggerBlocks } from './components/TriggerBlock';
import {
    ITEMS_PER_PAGE,
    getArtefactsForSelectedItem,
    getCaninesForSelectedDocking,
    getDucksForSelectedPerch,
    getFelinesForSelectedBattleground,
    getItemsOnPage,
    getItemsPerPage,
    getMutantsForSelectedMutarium,
    getTurtlesForSelectedBeach,
} from './config';
import { TabNames, Tabs, allMutantFarmData, findTabNameByIndex, getOrderByTypes } from './misc';

interface IStats {
    ducksEggProduction: string | number;
    ducksEggProductionActive: string | number;
    ducksToClaim: string | number;
    toClaimVegg: string | number;
    referrals: string | number;
    earnedOnReferrals: string | number;
    ducksCount: string | number;
}

interface IProps extends ICommonPageProps {
    actions: any;
    match: any;
    i18n: any;
    extraFee: any;
    duplicatorFee: any;
    potionFee: any;
}

interface IState extends ICommonPageState {
    address: string | null;
    pagesNumber: {
        [index: number]: number;
    };
    currentPage: {
        [index: number]: number;
    };
    items: {
        [index: number]: any[];
    };
    activeTab: number;

    showBuyPerch: boolean;
    hasFreePerch: boolean;
    selectedPerchColor: string;
    disableBuyBtn: boolean;

    perchModal: boolean;
    beachModal: boolean;
    mutariumModal: boolean;
    dockingModal: boolean;
    battlegroundModal: boolean;
    arModal: boolean;
    mantleModal: boolean;
    artModal: boolean;
    isVPerch: boolean;
    showSelectDuckForArtifactModal: boolean;
    showSelectArtefactForArtifactModal: boolean;
    selectDuckForPerchColor: string | null;
    selectTurtleForBeachColor: string | null;
    selectMutantForMutariumColor: string | null;
    selectCanineForDockingColor: string | null;
    selectFelineForBattlegroundColor: string | null;
    selectArtefactForItems: IArtefact | null;
    selectedMantleId: string | null;
    selectedArtefact: IArtefact | null;

    disableSelectDuckForPerch: boolean;
    disableSelectTurtleForBeach: boolean;
    disableSelectMutantForMutarium: boolean;
    disableSelectDuckForMantle: boolean;
    disableSelectCanineForDocking: boolean;
    disableSelectFelineForBattleground: boolean;
    disableSelectDuckForArGlasses: boolean;
    disableSelectDuckForArtefact: boolean;
    disableSelectArtefactForArtefact: boolean;

    stats: IStats;

    orderBy: string;
    orderByAsc: boolean;

    availableDucks: IDuckDetailsV2[];
}

type ItemWarArray = {
    artefactId: string;
    invested: number;
    level: string;
    type: string;
    count: number;
    status: string;
    artefact: { id: string; level: number };
};

class Portfolio extends React.Component<IProps, IState> {
    state: IState = {
        address: null,
        loaded: false,
        pagesNumber: {
            [Tabs.AllDucks]: 0,
            [Tabs.OnSale]: 0,
            [Tabs.Artefacts]: 0,
            [Tabs.OnFarming]: 0,
            [Tabs.BabyDucks]: 0,
            [Tabs.GenesisDuckling]: 0,
            [Tabs.BredDucklings]: 0,
            [Tabs.InWars]: 0,
            [Tabs.InGames]: 0,
            [Tabs.CanBreed]: 0,
            [Tabs.Turtles]: 0,
            [Tabs.TurtlesOnFarming]: 0,
            [Tabs.TurtlesCanBreed]: 0,
            [Tabs.TurtlesIdle]: 0,
            [Tabs.TurtlesOnSale]: 0,
            [Tabs.DucksIdle]: 0,
            [Tabs.Rebirths]: 0,
            [Tabs.RebirthsDucks]: 0,
            [Tabs.RebirthsTurtles]: 0,
            [Tabs.RebirthsCanines]: 0,
            [Tabs.RebirthsFelines]: 0,
            [Tabs.Pete]: 0,
            [Tabs.ShakeIt]: 0,
            [Tabs.OnVeggFarming]: 0,
            [Tabs.Mutants]: 0,
            [Tabs.MutantsOnFarming]: 0,
            [Tabs.MutantsOnSale]: 0,
            [Tabs.MutantsIdle]: 0,
            [Tabs.Canines]: 0,
            [Tabs.CaninesOnFarming]: 0,
            [Tabs.CaninesCanBreed]: 0,
            [Tabs.CaninesIdle]: 0,
            [Tabs.CaninesOnSale]: 0,
            [Tabs.Felines]: 0,
            [Tabs.FelinesOnFarming]: 0,
            [Tabs.FelinesCanBreed]: 0,
            [Tabs.FelinesIdle]: 0,
            [Tabs.FelinesOnSale]: 0,
        },
        currentPage: {
            [Tabs.AllDucks]: 1,
            [Tabs.OnSale]: 1,
            [Tabs.Artefacts]: 1,
            [Tabs.OnFarming]: 1,
            [Tabs.BabyDucks]: 1,
            [Tabs.GenesisDuckling]: 1,
            [Tabs.BredDucklings]: 1,
            [Tabs.InWars]: 1,
            [Tabs.InGames]: 1,
            [Tabs.CanBreed]: 1,
            [Tabs.Turtles]: 1,
            [Tabs.TurtlesOnFarming]: 1,
            [Tabs.TurtlesCanBreed]: 1,
            [Tabs.TurtlesIdle]: 1,
            [Tabs.TurtlesOnSale]: 1,
            [Tabs.DucksIdle]: 1,
            [Tabs.Rebirths]: 1,
            [Tabs.RebirthsDucks]: 1,
            [Tabs.RebirthsTurtles]: 1,
            [Tabs.RebirthsCanines]: 1,
            [Tabs.RebirthsFelines]: 1,
            [Tabs.Pete]: 1,
            [Tabs.ShakeIt]: 1,
            [Tabs.OnVeggFarming]: 1,
            [Tabs.Mutants]: 1,
            [Tabs.MutantsOnFarming]: 1,
            [Tabs.MutantsOnSale]: 1,
            [Tabs.MutantsIdle]: 1,
            [Tabs.Canines]: 1,
            [Tabs.CaninesOnFarming]: 1,
            [Tabs.CaninesCanBreed]: 1,
            [Tabs.CaninesIdle]: 1,
            [Tabs.CaninesOnSale]: 1,
            [Tabs.Felines]: 1,
            [Tabs.FelinesOnFarming]: 1,
            [Tabs.FelinesCanBreed]: 1,
            [Tabs.FelinesIdle]: 1,
            [Tabs.FelinesOnSale]: 1,
        },
        items: {
            [Tabs.AllDucks]: [],
            [Tabs.OnSale]: [],
            [Tabs.Artefacts]: [],
            [Tabs.OnFarming]: [],
            [Tabs.BabyDucks]: [],
            [Tabs.GenesisDuckling]: [],
            [Tabs.BredDucklings]: [],
            [Tabs.InWars]: [],
            [Tabs.Mantles]: [],
            [Tabs.LootBoxes]: [],
            [Tabs.Suits]: [],
            [Tabs.InGames]: [],
            [Tabs.CanBreed]: [],
            [Tabs.Turtles]: [],
            [Tabs.TurtlesOnFarming]: [],
            [Tabs.TurtlesCanBreed]: [],
            [Tabs.TurtlesIdle]: [],
            [Tabs.TurtlesOnSale]: [],
            [Tabs.ArGlasses]: [],
            [Tabs.DucksIdle]: [],
            [Tabs.Rebirths]: [],
            [Tabs.RebirthsDucks]: [],
            [Tabs.RebirthsTurtles]: [],
            [Tabs.RebirthsCanines]: [],
            [Tabs.RebirthsFelines]: [],
            [Tabs.Pete]: [],
            [Tabs.ShakeIt]: [],
            [Tabs.OnVeggFarming]: [],
            [Tabs.Mutants]: [],
            [Tabs.MutantsOnFarming]: [],
            [Tabs.MutantsOnSale]: [],
            [Tabs.MutantsIdle]: [],
            [Tabs.Canines]: [],
            [Tabs.CaninesOnFarming]: [],
            [Tabs.CaninesCanBreed]: [],
            [Tabs.CaninesIdle]: [],
            [Tabs.CaninesOnSale]: [],
            [Tabs.Felines]: [],
            [Tabs.FelinesOnFarming]: [],
            [Tabs.FelinesCanBreed]: [],
            [Tabs.FelinesIdle]: [],
            [Tabs.FelinesOnSale]: [],
        },

        activeTab: Tabs.AllDucks,

        showBuyPerch: false,
        hasFreePerch: false,
        selectedPerchColor: 'Y',
        disableBuyBtn: false,

        perchModal: false,
        beachModal: false,
        mutariumModal: false,
        dockingModal: false,
        battlegroundModal: false,
        arModal: false,
        artModal: false,
        mantleModal: false,
        isVPerch: false,
        showSelectDuckForArtifactModal: false,
        showSelectArtefactForArtifactModal: false,
        selectDuckForPerchColor: null,
        selectTurtleForBeachColor: null,
        selectMutantForMutariumColor: null,
        selectCanineForDockingColor: null,
        selectFelineForBattlegroundColor: null,
        selectArtefactForItems: null,
        selectedMantleId: null,
        selectedArtefact: null,
        disableSelectDuckForPerch: false,
        disableSelectTurtleForBeach: false,
        disableSelectMutantForMutarium: false,
        disableSelectCanineForDocking: false,
        disableSelectFelineForBattleground: false,
        disableSelectDuckForMantle: false,
        disableSelectDuckForArGlasses: false,
        disableSelectDuckForArtefact: false,
        disableSelectArtefactForArtefact: false,

        stats: {
            ducksEggProduction: '...',
            ducksEggProductionActive: '...',
            ducksToClaim: '...',
            toClaimVegg: '...',
            referrals: '...',
            earnedOnReferrals: '...',
            ducksCount: '...',
        },

        orderBy: getOrderByTypes(this.props.t).hatchDate,
        orderByAsc: true,

        availableDucks: [],
    };

    async componentDidMount() {
        const {
            auth,
            match: { params },
        } = this.props;

        const address = params && params.address && params.address !== 'null' ? params.address : auth.address;
        const activeTab = params && params.tab && params.tab !== 'null' && TabNames[params.tab] ? params.tab : '';

        if (TabNames[activeTab]) {
            this.setState({
                activeTab: TabNames[activeTab],
            });
        }

        if (!isAddress(address)) {
            this.setState({
                address,
                loaded: true,
            });
        } else {
            try {
                await this.updateDucks(address);
                this.updateEmptyPerches(address);
                this.updateLootBoxes(address);
                this.updateFreeMantles(address);
                this.updateAvailableArGlasses(address);
                this.updatePete(address);
                this.updateAllRebirths(address);
                this.updateRebirthsDucks(address);
                this.updateRebirthsTurtles(address);
                this.updateRebirthsCanines(address);
                this.updateRebirthsFelines(address);
                this.updateBabyDucks(address);
                this.updateShakeIt(address);

                this.setState({ availableDucks: await this.updateAvailableDucks(address) });

                this.setState({
                    address,
                    loaded: true,
                });
                this.intervalPointer = setInterval(() => {
                    if (!this.state.loaded) return;
                    this.updateDucks(address);
                }, 90000);
            } catch (e) {
                // eslint-disable-next-line no-console
                console.log(e);
                // @ts-expect-error auto-switched from ts-ignore
                showErrorMessage(this.props.t, e.message.toString());
                this.setState({
                    loaded: true,
                });
            }
        }
    }

    componentWillUnmount() {
        try {
            if (this.intervalPointer) {
                window.clearInterval(this.intervalPointer);
            }
        } catch (e) {
            // eslint-disable-next-line no-console
            console.error(e);
        }
    }

    async updateEmptyPerches(address: string | null) {
        if (!address) return;
        const emptyPerches = await farmingService.getEmptyPerches(address);
        const emptyBeaches = await turtlesFarmingService.getEmptySands(address);
        const emptyVPerches = await veggFarmingService.getEmptyPerches(address);
        const emptyMutarium = await mutantsFarmingService.getEmptyMutariums(address);

        const emptyDockings = await caninesFarmingService.getEmptyFarmingItem(address);
        const emptyBattlegrounds = await felinesFarmingService.getEmptyFarmingItem(address);
        const emptyPerchesArr: any[] = [];

        Object.keys(emptyPerches).forEach((color) => {
            for (let k = 0; k < emptyPerches[color]; k++) {
                emptyPerchesArr.push({
                    color,
                    isPerch: true,
                });
            }
        });

        const emptyVPerchesArr: any[] = [];
        Object.keys(emptyVPerches).forEach((color) => {
            for (let k = 0; k < emptyVPerches[color]; k++) {
                emptyVPerchesArr.push({
                    color,
                    isVPerch: true,
                });
            }
        });

        const emptyBeachesArr: any[] = [];

        Object.keys(emptyBeaches).forEach((color) => {
            for (let k = 0; k < emptyBeaches[color]; k++) {
                emptyBeachesArr.push({
                    color,
                    isBeach: true,
                });
            }
        });

        const emptyMutariumArr: any[] = [];

        Object.keys(emptyMutarium).forEach((color) => {
            for (let k = 0; k < emptyMutarium[color]; k++) {
                emptyMutariumArr.push({
                    color,
                    isMutarium: true,
                });
            }
        });

        const emptyDockingsArr: any[] = [];

        Object.keys(emptyDockings).forEach((color) => {
            for (let k = 0; k < emptyDockings[color]; k++) {
                emptyDockingsArr.push({
                    color,
                    isDocking: true,
                });
            }
        });

        const emptyBattlegroundsArr: any[] = [];

        Object.keys(emptyBattlegrounds).forEach((color) => {
            for (let k = 0; k < emptyBattlegrounds[color]; k++) {
                emptyBattlegroundsArr.push({
                    color,
                    isBattleground: true,
                });
            }
        });

        this.props.actions.updateBalances(this.props.auth.address);
        this.setState(({ items, pagesNumber }) => ({
            items: {
                ...items,
                // [Tabs.Artefacts]: [...emptyBeachesArr, ...emptyVPerchesArr, ...emptyPerchesArr], I don't know why it was duplied.
                [Tabs.Artefacts]: [
                    ...emptyBeachesArr,
                    ...emptyVPerchesArr,
                    ...emptyPerchesArr,
                    ...emptyMutariumArr,
                    ...emptyDockingsArr,
                    ...emptyDockingsArr,
                    ...emptyBattlegroundsArr,
                ],
            },
            pagesNumber: {
                ...pagesNumber,
                [Tabs.Artefacts]: 0,
            },
        }));
    }

    async updateFreeMantles(address) {
        const freeArtefacts: any[] = await warsService.getFreeMantles(address);

        this.setState(({ items, pagesNumber }) => ({
            items: {
                ...items,
                [Tabs.Mantles]: freeArtefacts,
            },
            pagesNumber: {
                ...pagesNumber,
                [Tabs.Mantles]: 0,
            },
        }));
    }

    async updatePete(address) {
        const allPete = await peteService.getAllPete(address);
        this.setState(({ items, pagesNumber }) => ({
            items: {
                ...items,
                [Tabs.Pete]: allPete,
            },
            pagesNumber: {
                ...pagesNumber,
                [Tabs.Pete]: 0,
            },
        }));
    }

    async updateShakeIt(address) {
        const allShakeIt = await shakeItService.getShakes(address);
        const filteredShakeIt = allShakeIt.filter(
            (shakeIt) => shakeIt.status === 'open' && shakeIt.assetId !== undefined,
        );
        this.setState(({ items, pagesNumber }) => ({
            items: {
                ...items,
                [Tabs.ShakeIt]: filteredShakeIt,
            },
            pagesNumber: {
                ...pagesNumber,
                [Tabs.ShakeIt]: Math.ceil(filteredShakeIt.length / 4),
            },
        }));
    }

    async updateAvailableArGlasses(address) {
        const availableArGlassesNumber = await duckHuntService.fetchAvailableItemsNumber(address);
        this.setState(({ items, pagesNumber }) => ({
            items: {
                ...items,
                [Tabs.ArGlasses]: new Array(availableArGlassesNumber).fill('ArGlasses'),
            },
            pagesNumber,
        }));
    }

    async updateLootBoxes(address) {
        if (!isAddress(address)) {
            return;
        }
        const artefacts = await artefactService.fetchAllArtefactsForUser(address);

        this.setState(({ items, pagesNumber }) => ({
            items: {
                ...items,
                [Tabs.LootBoxes]: artefacts,
            },
            pagesNumber: {
                ...pagesNumber,
                [Tabs.LootBoxes]: 0,
            },
        }));
    }

    updateOneArtefact = async (artefactId: assetId) => {
        const { items } = this.state;
        const artefacts = [...items[Tabs.LootBoxes]];
        const i = artefacts.findIndex(({ assetId }) => assetId === artefactId);
        if (i === -1) {
            return;
        }
        artefacts[i] = await artefactService.getArtefactDetails(artefactId);

        this.setState(({ items }) => ({
            items: {
                ...items,
                [Tabs.LootBoxes]: [...artefacts],
            },
        }));
    };

    removeOneArtefact = async (artefactId: assetId): Promise<void> => {
        const { items } = this.state;
        const artefacts = [...items[Tabs.LootBoxes]];

        this.setState(({ items }) => ({
            items: {
                ...items,
                [Tabs.LootBoxes]: artefacts.filter(({ assetId }) => assetId !== artefactId),
            },
        }));
    };

    async updateAllRebirths(address) {
        const rebirthsDucks = await rebirthService.getRebirths(address);
        const rebirthsTurtles = await rebirthTurtleService.getRebirths(address);
        const rebirthsCanines = await rebirthCanineService.getRebirths(address);
        const rebirthsFelines = await rebirthFelineService.getRebirths(address);

        const rebirthsDucksWithType = rebirthsDucks.map((rebirth) => ({
            ...rebirth,
            animalType: AnimalType.DUCKS,
        }));

        const rebirthsTurtlesWithType = rebirthsTurtles.map((rebirth) => ({
            ...rebirth,
            animalType: AnimalType.TURTLES,
        }));

        const rebirthsCaninesWithType = rebirthsCanines.map((rebirth) => ({
            ...rebirth,
            animalType: AnimalType.CANINES,
        }));

        const rebirthsFelinesWithType = rebirthsFelines.map((rebirth) => ({
            ...rebirth,
            animalType: AnimalType.FELINES,
        }));

        const rebirths = [
            ...rebirthsDucksWithType,
            ...rebirthsTurtlesWithType,
            ...rebirthsCaninesWithType,
            ...rebirthsFelinesWithType,
        ];

        const filteredRebirths = rebirths.filter(
            (rebirth) => rebirth.status === 'open' && rebirth.assetId !== undefined,
        );

        this.setState(({ items, pagesNumber }) => ({
            items: {
                ...items,
                [Tabs.Rebirths]: filteredRebirths,
            },
            pagesNumber: {
                ...pagesNumber,
                [Tabs.Rebirths]: Math.ceil(filteredRebirths.length / 5),
            },
        }));
    }

    async updateRebirthsDucks(address) {
        const rebirths = await rebirthService.getRebirths(address);
        const filteredRebirths = rebirths.filter(
            (rebirth) => rebirth.status === 'open' && rebirth.assetId !== undefined,
        );

        this.setState(({ items, pagesNumber }) => ({
            items: {
                ...items,
                [Tabs.RebirthsDucks]: filteredRebirths,
            },
            pagesNumber: {
                ...pagesNumber,
                [Tabs.RebirthsDucks]: Math.ceil(filteredRebirths.length / 5),
            },
        }));
    }

    async updateRebirthsTurtles(address) {
        const rebirths = await rebirthTurtleService.getRebirths(address);
        const filteredRebirths = rebirths.filter(
            (rebirth) => rebirth.status === 'open' && rebirth.assetId !== undefined,
        );

        this.setState(({ items, pagesNumber }) => ({
            items: {
                ...items,
                [Tabs.RebirthsTurtles]: filteredRebirths,
            },
            pagesNumber: {
                ...pagesNumber,
                [Tabs.RebirthsTurtles]: Math.ceil(filteredRebirths.length / 5),
            },
        }));
    }

    async updateRebirthsCanines(address) {
        const rebirths = await rebirthCanineService.getRebirths(address);
        const filteredRebirths = rebirths.filter(
            (rebirth) => rebirth.status === 'open' && rebirth.assetId !== undefined,
        );

        this.setState(({ items, pagesNumber }) => ({
            items: {
                ...items,
                [Tabs.RebirthsCanines]: filteredRebirths,
            },
            pagesNumber: {
                ...pagesNumber,
                [Tabs.RebirthsCanines]: Math.ceil(filteredRebirths.length / 5),
            },
        }));
    }

    async updateRebirthsFelines(address) {
        const rebirths = await rebirthFelineService.getRebirths(address);
        const filteredRebirths = rebirths.filter(
            (rebirth) => rebirth.status === 'open' && rebirth.assetId !== undefined,
        );

        this.setState(({ items, pagesNumber }) => ({
            items: {
                ...items,
                [Tabs.RebirthsFelines]: filteredRebirths,
            },
            pagesNumber: {
                ...pagesNumber,
                [Tabs.RebirthsFelines]: Math.ceil(filteredRebirths.length / 5),
            },
        }));
    }

    async updateBabyDucks(address: addressId) {
        const { data: babyDucks } = await babyDuckService.fetchBabyDucksForAddress(address);

        const bredDucklings = babyDucks.filter(isBredDuckling);
        const genesisDucklings = babyDucks.filter(not(isBredDuckling));

        this.setState(({ items, pagesNumber }) => ({
            items: {
                ...items,
                [Tabs.BabyDucks]: babyDucks,
                [Tabs.GenesisDuckling]: genesisDucklings,
                [Tabs.BredDucklings]: bredDucklings,
            },
            pagesNumber: {
                ...pagesNumber,
                [Tabs.BabyDucks]: Math.ceil(babyDucks.length / 12),
                [Tabs.GenesisDuckling]: Math.ceil(genesisDucklings.length / 12),
                [Tabs.BredDucklings]: Math.ceil(bredDucklings.length / 12),
            },
        }));
    }

    async updateAvailableDucks(address: addressId): Promise<IDuckDetailsV2[]> {
        return ducksService.fetchFreeDucks(address);
    }

    injectHuntParams = async () => {
        // TODO, can we not clean this up fully since we already have the hunt params with seperate calls?
        return '';
        const { activeTab, orderBy, orderByAsc, currentPage, items } = this.state;
        if (
            ![Tabs.AllDucks, Tabs.InWars, Tabs.InGames, Tabs.OnFarming, Tabs.OnSale, Tabs.CanBreed].includes(activeTab)
        ) {
            return;
        }

        const itemsPerPage = getItemsPerPage({ activeTab });
        const itemsOnPage = getItemsOnPage({
            currentPage: currentPage[activeTab],
            items: items[activeTab],
            itemsPerPage,
            orderBy,
            orderByAsc,
            t: this.props.t,
        });

        const itemsWithoutHuntParam = itemsOnPage.filter((item) => !item.hunt);
        if (!itemsWithoutHuntParam.length) {
            return;
        }

        try {
            const ducksWithHuntParams = await ducksService.fetchUserPageDucksHuntParams(itemsWithoutHuntParam);

            const hashMap = indexBy(prop('assetId'), ducksWithHuntParams);

            this.setState(({ items }) => ({
                items: {
                    ...items,
                    [activeTab]: items[activeTab].map((duck) => {
                        const duckWithHuntParams = hashMap[duck.assetId];

                        return {
                            ...duck,
                            hunt: duckWithHuntParams?.hunt,
                            huntPower: duckWithHuntParams?.huntPower,
                        };
                    }),
                },
            }));
        } catch (err) {
            console.error('Failed to load hunt params', err);
        }
    };

    async updateDucks(address: string | null) {
        const { stats } = this.state;

        if (!isAddress(address)) {
            return;
        }

        const [readyDucks, turtles, canines, felines, mutants] = await Promise.all([
            ducksService.fetchUserPageDucksV2(address),
            turtlesService.fetchUserPageTurtleV2(address),
            caninesService.fetchUserPageCanineV2(address),
            felinesService.fetchUserPageFelinesV2(address),
            mutantsService.fetchUserPageMutantsV2(address),
        ]);

        const ducksOnVeggFarming = readyDucks.filter((duck) => duck.onFarmingVegg);
        const ducksOnFarming = readyDucks.filter((duck) => duck.onFarming);
        const ducksOnSale = readyDucks.filter((duck) => duck.onSale);
        const fertileDucks = readyDucks.filter((duck) => duck.canBreed);
        const ducksInWars = readyDucks.filter((duck) => duck.inWars);
        const ducksInGames = readyDucks.filter((duck) => duck.inWars || duck.inHunt || duck.inRental);
        const ducksIdle = readyDucks.filter((duck) => duck.locks.length === 0);

        const turtlesOnFarming = turtles.filter((turtle) => turtle.onFarming);
        const turtlesOnSale = turtles.filter((turtle) => turtle.onSale);
        const TurtlesIdle = turtles.filter((turtle) => !turtle.onFarming && !turtle.onSale);
        const fertileTurtles = turtles.filter((turtle) => turtle.canBreed);

        const mutantsOnFarming = mutants.filter((mutant) => mutant.onFarming);
        const mutantsOnSale = mutants.filter((mutant) => mutant.onSale);
        const mutantsIdle = mutants.filter((mutant) => mutant.locks.length === 0);

        const caninesOnFarming = canines.filter((canine) => canine.onFarming);
        const caninesOnSale = canines.filter((canine) => canine.onSale);
        const fertileCanines = canines.filter((canine) => canine.canBreed);
        const caninesIdle = canines.filter((canine) => canine.locks.length === 0);

        const felinesOnFarming = felines.filter((feline) => feline.onFarming);
        const felinesOnSale = felines.filter((feline) => feline.onSale);
        const fertileFelines = felines.filter((feline) => feline.canBreed);
        const felinesIdle = felines.filter((feline) => feline.locks.length === 0);

        /* Despite the canine and feline stakes, here it is as an egg for reasons of practicality.
         One day when the portfolio is refactored, this must be changed. */
        const defaultAnimalsValue = {
            ducks: 0,
            canines: 0,
            felines: 0,
        };

        const eggProductionTotal = { ...defaultAnimalsValue };
        const eggProductionActive = { ...defaultAnimalsValue };
        const toClaim = defaultAnimalsValue;
        let toClaimVegg = 0;
        let veggFarmingPower = 0;
        let globalVeggFarmingPower = 0;
        const globalFarmingPower = { ...defaultAnimalsValue };
        const farmingPower = { ...defaultAnimalsValue };

        ducksOnVeggFarming.forEach((duck) => {
            if (duck.veggFarmingParams?.toClaim) {
                toClaimVegg += duck.veggFarmingParams?.toClaim > 0 ? duck.veggFarmingParams.toClaim : 0;
            }
            if (duck.veggFarmingPower !== undefined) {
                veggFarmingPower += duck.veggFarmingPower;
            }
            if (duck.veggFarmingParams?.globalFarmingPower !== undefined && globalVeggFarmingPower === 0) {
                globalVeggFarmingPower = duck.veggFarmingParams.globalFarmingPower;
            }
        });

        const animalsOnFarming = (animalArray: any[], animalType: 'ducks' | 'canines' | 'felines') => {
            animalArray.forEach((animal) => {
                if (animal.farmingParams?.toClaim && animal.onFarming) {
                    toClaim[animalType] += animal?.farmingParams?.toClaim ?? 0;
                }
                if (animal?.farmingPower !== undefined) {
                    farmingPower[animalType] += animal.farmingPower;
                }
                if (animal.farmingParams?.globalFarmingPower !== undefined) {
                    globalFarmingPower[animalType] = animal.farmingParams.globalFarmingPower;
                }
                if (animal.eggProduction != null) {
                    eggProductionActive[animalType] += parseFloat(animal.eggProduction ?? 0);
                }
            });

            eggProductionTotal[animalType] = 40 * 30.4;
        };

        animalsOnFarming(ducksOnFarming, 'ducks');
        animalsOnFarming(caninesOnFarming, 'canines');
        animalsOnFarming(felinesOnFarming, 'felines');

        const calculateAnimalsToClaim = (animalArray: any[], animalType: 'ducks' | 'canines' | 'felines') => {
            animalArray.forEach((animal) => {
                toClaim[animalType] +=
                    animal.onFarming &&
                    animal.toClaim &&
                    parseFloat((Math.floor(animal.farmingParams.toClaim) / 100).toFixed(2))
                        ? parseFloat((Math.floor(animal.farmingParams.toClaim) / 100).toFixed(2))
                        : 0;
            });
        };

        const allMutantsDataFarming = allMutantFarmData(mutantsOnFarming);
        calculateAnimalsToClaim(readyDucks, 'ducks');
        calculateAnimalsToClaim(canines, 'canines');
        calculateAnimalsToClaim(felines, 'felines');

        let turtleSpiceProduction = 0;

        const turtleFarmingPowerDetails = await turtlesService.turtleFarmingService.fetchFarmingGlobals();
        const globalTurtleFarmPower = turtleFarmingPowerDetails.globalFarmingPower;
        const userTurtleFarmingPower = await turtlesFarmingService.getAddressFarmPower(address);
        turtleSpiceProduction = userTurtleFarmingPower;

        const ducksPercentageUserFarm =
            globalFarmingPower.ducks === 0 ? 0 : ((farmingPower.ducks / globalFarmingPower.ducks) * 100).toFixed(2);

        const turtlePercentageUserFarm =
            globalTurtleFarmPower === 0 ? 0 : ((userTurtleFarmingPower / globalTurtleFarmPower) * 100).toFixed(2);

        const caninePercentageUserFarm =
            globalFarmingPower.canines === 0
                ? 0
                : ((farmingPower.canines / globalFarmingPower.canines) * 100).toFixed(2);

        const felinePercentageUserFarm =
            globalFarmingPower.felines === 0
                ? 0
                : ((farmingPower.felines / globalFarmingPower.felines) * 100).toFixed(2);

        // TODO: commented this out as it is not used (I believe, leaving it here in case i am wrong)
        /*** referralService
            .getReferrerReward(address)
            .then((res) => {
                this.setState(({ stats: oldStats }) => ({
                    stats: {
                        ...oldStats,
                        earnedOnReferrals: (res / 1e2).toFixed(2),
                    },
                }));
            })
            .catch((e) => {
                showSuccessMessage(this.props.t, e.message.toString());
            });

        referralService
            .getReferralsCount(address)
            .then((res) => {
                console.log('portfolio ref');
                this.setState(({ stats: oldStats }) => ({
                    stats: {
                        ...oldStats,
                        referrals: res.toFixed(0),
                    },
                }));
            })
            .catch((e) => {
                showSuccessMessage(this.props.t, e.message.toString());
            });
        ***/

        this.props.actions.updateBalances(this.props.auth.address);
        this.setState(
            ({ items, pagesNumber }) => ({
                items: {
                    ...items,
                    [Tabs.AllDucks]: readyDucks,
                    [Tabs.OnSale]: ducksOnSale,
                    [Tabs.TurtlesOnFarming]: turtlesOnFarming,
                    [Tabs.TurtlesIdle]: TurtlesIdle,
                    [Tabs.InWars]: ducksInWars,
                    [Tabs.InGames]: ducksInGames,
                    [Tabs.CanBreed]: fertileDucks,
                    [Tabs.Turtles]: turtles,
                    [Tabs.TurtlesCanBreed]: fertileTurtles,
                    [Tabs.TurtlesOnSale]: turtlesOnSale,
                    [Tabs.DucksIdle]: ducksIdle,
                    [Tabs.OnFarming]: ducksOnFarming,
                    [Tabs.OnVeggFarming]: ducksOnVeggFarming,
                    [Tabs.Mutants]: mutants,
                    [Tabs.MutantsOnFarming]: mutantsOnFarming,
                    [Tabs.MutantsOnSale]: mutantsOnSale,
                    [Tabs.MutantsIdle]: mutantsIdle,
                    [Tabs.Canines]: canines,
                    [Tabs.CaninesIdle]: caninesIdle,
                    [Tabs.CaninesCanBreed]: fertileCanines,
                    [Tabs.CaninesOnFarming]: caninesOnFarming,
                    [Tabs.CaninesOnSale]: caninesOnSale,
                    [Tabs.Felines]: felines,
                    [Tabs.FelinesIdle]: felinesIdle,
                    [Tabs.FelinesCanBreed]: fertileFelines,
                    [Tabs.FelinesOnFarming]: felinesOnFarming,
                    [Tabs.FelinesOnSale]: felinesOnSale,
                },
                pagesNumber: {
                    ...pagesNumber,
                    [Tabs.AllDucks]: Math.ceil(readyDucks.length / ITEMS_PER_PAGE),
                    [Tabs.InWars]: Math.ceil(ducksInWars.length / ITEMS_PER_PAGE),
                    [Tabs.InGames]: Math.ceil(ducksInGames.length / ITEMS_PER_PAGE),
                    [Tabs.CanBreed]: Math.ceil(fertileDucks.length / ITEMS_PER_PAGE),
                    [Tabs.OnFarming]: Math.ceil(ducksOnFarming.length / ITEMS_PER_PAGE),
                    [Tabs.OnVeggFarming]: Math.ceil(ducksOnVeggFarming.length / ITEMS_PER_PAGE),
                    [Tabs.OnSale]: Math.ceil(ducksOnSale.length / ITEMS_PER_PAGE),
                    [Tabs.DucksIdle]: Math.ceil(ducksIdle.length / ITEMS_PER_PAGE),
                    [Tabs.Turtles]: Math.ceil(turtles.length / ITEMS_PER_PAGE),
                    [Tabs.TurtlesOnFarming]: Math.ceil(turtlesOnFarming.length / ITEMS_PER_PAGE),
                    [Tabs.TurtlesCanBreed]: Math.ceil(fertileTurtles.length / ITEMS_PER_PAGE),
                    [Tabs.TurtlesOnSale]: Math.ceil(turtlesOnSale.length / ITEMS_PER_PAGE),
                    [Tabs.TurtlesIdle]: Math.ceil(TurtlesIdle.length / ITEMS_PER_PAGE),
                    [Tabs.Canines]: Math.ceil(canines.length / ITEMS_PER_PAGE),
                    [Tabs.CaninesCanBreed]: Math.ceil(fertileCanines.length / ITEMS_PER_PAGE),
                    [Tabs.CaninesOnFarming]: Math.ceil(caninesOnFarming.length / ITEMS_PER_PAGE),
                    [Tabs.CaninesOnSale]: Math.ceil(caninesOnSale.length / ITEMS_PER_PAGE),
                    [Tabs.CaninesIdle]: Math.ceil(caninesIdle.length / ITEMS_PER_PAGE),
                    [Tabs.Felines]: Math.ceil(felines.length / ITEMS_PER_PAGE),
                    [Tabs.FelinesCanBreed]: Math.ceil(fertileFelines.length / ITEMS_PER_PAGE),
                    [Tabs.FelinesOnFarming]: Math.ceil(felinesOnFarming.length / ITEMS_PER_PAGE),
                    [Tabs.FelinesOnSale]: Math.ceil(felinesOnSale.length / ITEMS_PER_PAGE),
                    [Tabs.FelinesIdle]: Math.ceil(felinesIdle.length / ITEMS_PER_PAGE),
                    [Tabs.Mutants]: Math.ceil(mutants.length / ITEMS_PER_PAGE),
                    [Tabs.MutantsOnFarming]: Math.ceil(mutantsOnFarming.length / ITEMS_PER_PAGE),
                    [Tabs.MutantsOnSale]: Math.ceil(mutantsOnSale.length / ITEMS_PER_PAGE),
                    [Tabs.MutantsIdle]: Math.ceil(mutantsIdle.length / ITEMS_PER_PAGE),
                },
                stats: {
                    ...stats,
                    ducksEggProduction: eggProductionTotal.ducks.toFixed(2),
                    ducksEggProductionActive: eggProductionActive.ducks.toFixed(2),
                    ducksToClaim: toClaim.ducks.toFixed(2),
                    caninesWavesProduction: eggProductionTotal.canines.toFixed(2),
                    caninesWavesProductionActive: eggProductionActive.canines.toFixed(2),
                    caninesToClaim: toClaim.canines.toFixed(2),
                    felinesPeteProduction: eggProductionTotal.felines.toFixed(2),
                    felinesPeteProductionActive: eggProductionActive.felines.toFixed(2),
                    felinesToClaim: toClaim.felines.toFixed(2),
                    spiceProduction: turtleSpiceProduction.toFixed(2),
                    spiceTurtleProductionActive: userTurtleFarmingPower,
                    globalTurtleFarmingPower: globalTurtleFarmPower,
                    shareUserDuckFarmPower: ducksPercentageUserFarm,
                    shareUserTurtleFarmPower: turtlePercentageUserFarm,
                    shareUserCanineFarmPower: caninePercentageUserFarm,
                    shareUserFelineFarmPower: felinePercentageUserFarm,
                    toClaimVeggs: toClaimVegg,
                    userVeggFarmingPower: veggFarmingPower,
                    globalFarmingPowerVegg: globalVeggFarmingPower,
                    globalFarmingPower,
                    farmingPower,
                    allMutantsDataFarming,
                },
            }),
            () => {
                // this.updateFarmCap();
                this.injectHuntParams();
            },
        );
    }

    // Disabling this method since we do not use it in the overview page anymore.
    /** async updateFarmCap() {
        const { items, stats } = this.state;

        if (items[Tabs.AllDucks].length === 0) {
            return;
        }

        const duckPrices = await scanService.getDucksMarketPrice(this.state.items[Tabs.AllDucks]);
        const eggPrice = await pricesAndBalanceService.getEggPrice();
        const totalPriceInEgg = duckPrices.reduce((acc, { marketPrice }) => acc + marketPrice, 0);
        stats.ducksPrice = ((totalPriceInEgg / 1e8) * eggPrice).toFixed(0);

        this.setState({ stats });
    }**/

    intervalPointer: any = null;

    setActiveTab = (tab) => {
        this.setState(
            {
                activeTab: tab,
            },
            () => {
                if (this.state.address !== null) {
                    window.history.replaceState(
                        null,
                        document.title,
                        `/portfolio/${this.state.address}/${findTabNameByIndex[this.state.activeTab]}`,
                    );
                }
                this.injectHuntParams();
            },
        );
    };

    toggleBuyPerch = () => {
        this.setState(({ showBuyPerch }) => ({
            showBuyPerch: !showBuyPerch,
        }));
    };

    closeSelectDuckForArtifactModal = () => {
        this.setState({
            showSelectDuckForArtifactModal: false,
            selectedArtefact: null,
        });
    };

    closeSelectArtefactForArtifactModal = () => {
        this.setState({
            showSelectArtefactForArtifactModal: false,
            selectedArtefact: null,
        });
    };

    clickOnPage = (pageNumber, e) => {
        const { currentPage } = this.state;
        currentPage[this.state.activeTab] = pageNumber;
        this.setState({ currentPage }, () => {
            this.injectHuntParams();
        });
        e.preventDefault();
        return false;
    };

    clickOnNextPage = (e) => {
        const { currentPage } = this.state;
        currentPage[this.state.activeTab] += currentPage[this.state.activeTab];
        this.setState({ currentPage }, () => {
            this.injectHuntParams();
        });
        e.preventDefault();
        return false;
    };

    clickOnPrevPage = (e) => {
        const { currentPage } = this.state;
        currentPage[this.state.activeTab] -= currentPage[this.state.activeTab];
        this.setState({ currentPage }, () => {
            this.injectHuntParams();
        });
        e.preventDefault();
        return false;
    };

    setSelectedPerchColor = (color) => {
        this.setState({
            selectedPerchColor: color,
        });
    };

    togglePerchModal = () => {
        this.setState(({ perchModal }) => ({
            perchModal: !perchModal,
        }));
    };

    toggleBeachModal = () => {
        this.setState(({ beachModal }) => ({
            beachModal: !beachModal,
        }));
    };

    toggleMutariumModal = () => {
        this.setState(({ mutariumModal }) => ({
            mutariumModal: !mutariumModal,
        }));
    };

    toggleDockingModal = () => {
        this.setState(({ dockingModal }) => ({
            dockingModal: !dockingModal,
        }));
    };

    toggleBattlegroundModal = () => {
        this.setState(({ battlegroundModal }) => ({
            battlegroundModal: !battlegroundModal,
        }));
    };

    toggleArGlassesModal = () => {
        this.setState(({ arModal }) => ({
            arModal: !arModal,
        }));
    };

    toggleArtItemsModal = () => {
        this.setState(({ artModal }) => ({
            artModal: !artModal,
        }));
    };

    toggleMantleModal = () => {
        this.setState(({ mantleModal }) => ({
            mantleModal: !mantleModal,
        }));
    };

    selectDuckForPerchClick(color, isVPerchValue) {
        this.setState({
            perchModal: true,
            selectDuckForPerchColor: color,
            isVPerch: isVPerchValue,
        });
    }

    selectTurtleForBeachClick(color) {
        this.setState({
            beachModal: true,
            selectTurtleForBeachColor: color,
        });
    }

    selectCanineForDockingClick(color) {
        this.setState({
            dockingModal: true,
            selectCanineForDockingColor: color,
        });
    }

    selectMutantForMutariumClick(color) {
        this.setState({
            mutariumModal: true,
            selectMutantForMutariumColor: color,
        });
    }

    selectFelineForBattlegroundClick(color) {
        this.setState({
            battlegroundModal: true,
            selectFelineForBattlegroundColor: color,
        });
    }

    selectDuckForArClick = () => {
        this.setState({
            arModal: true,
        });
    };

    selectDuckForMantleClick(mantleId: string) {
        this.setState({
            mantleModal: true,
            selectedMantleId: mantleId,
        });
    }

    selectArtefactForItemsClick(artefact: IArtefact) {
        this.setState({
            artModal: true,
            selectArtefactForItems: artefact,
        });
    }

    checkIfDuckIsOnHouseAndReturnDapp = (duck) => {
        const MEGA_HOUSE = getAddress('MEGA_DUCK_HOUSE_DAPP');
        const DUCK_HOUSE = getAddress('DUCK_HOUSE_DAPP');
        const XMAS_STABLE = getAddress('XMAS_STBLE_DAPP');
        for (const lock of duck.locks) {
            if (lock.dApp === MEGA_HOUSE || lock.dApp === DUCK_HOUSE || lock.dApp === XMAS_STABLE) {
                return lock.dApp;
            }
        }
        return null;
    };

    claimRewardFunction = async (
        animal: { [key: string]: any },
        isVeggFarming: boolean,
        isFarming: boolean,
        animalType: AnimalType = AnimalType.DUCKS,
    ) => {
        let isOnHouse = null;
        if (animalType === AnimalType.DUCKS) {
            isOnHouse = this.checkIfDuckIsOnHouseAndReturnDapp(animal);
        }

        try {
            const typeClaim = async (assetId, isVeggFarming: boolean, isFarming: boolean) => {
                if (isOnHouse) {
                    return authService.claimRewardDuckIntoHouseAddresss(
                        this.props.auth.type,
                        isOnHouse,
                        assetId,
                        this.props.extraFee,
                    );
                }
                if (isFarming) {
                    if (animalType === AnimalType.CANINES || animalType === AnimalType.FELINES) {
                        return authService.animalFarmingClaim(
                            this.props.auth.type,
                            assetId,
                            this.props.extraFee,
                            animalType,
                        );
                    }

                    return authService.farmingClaim(this.props.auth.type, assetId, this.props.extraFee);
                }
                return authService.farmingVeggClaim(this.props.auth.type, assetId, this.props.extraFee);
            };
            let claimTx = await typeClaim(animal.assetId, isVeggFarming, isFarming);

            if (typeof claimTx === 'string') {
                claimTx = JSON.parse(claimTx);
            }

            await transactionService.waitForTx(claimTx.id);
            this.updateDucks(this.state.address);
            this.props.actions.updateBalances(this.props.auth.address);
            showSuccessMessage(
                this.props.t,
                isVeggFarming ? 'portfolio.successfully_claimed_vegg' : 'portfolio.successfully_claimed_asset',
                { asset: pluralize(AnimalCalls[animalType].farmingAsset) },
            );
        } catch (e) {
            transactionService.handleException(e, ({ message }) => showErrorMessage(this.props.t, message, e));
        }
    };

    claimMutantRewardFunction = async (mutantId: string) => {
        try {
            const typeClaim = await authService.farmingMutantClaim(this.props.auth.type, mutantId, this.props.extraFee);

            let claimTx = await typeClaim(mutantId);

            if (typeof claimTx === 'string') {
                claimTx = JSON.parse(claimTx);
            }

            await apiService.waitForTx(claimTx.id);
            this.updateDucks(this.state.address);
            this.props.actions.updateBalances(this.props.auth.address);
            showSuccessMessage(this.props.t, 'portfolio.successfully_claimed_reward');
        } catch (e) {
            transactionService.handleException(e, ({ message }) => showErrorMessage(this.props.t, message, e));
        }
    };

    selectDuckForPerch = async (genotype, assetId) => {
        this.setState({
            disableSelectDuckForPerch: true,
        });
        try {
            const typeStake = async () =>
                this.state.isVPerch
                    ? authService.stakeNftVFarming(
                          this.props.auth.type,
                          assetId,
                          this.state.selectDuckForPerchColor,
                          this.props.extraFee,
                      )
                    : authService.stakeNftFarming(
                          this.props.auth.type,
                          assetId,
                          this.state.selectDuckForPerchColor,
                          false,
                          false,
                          this.props.extraFee,
                      );

            let stakeTx = await typeStake();
            if (typeof stakeTx === 'string') {
                stakeTx = JSON.parse(stakeTx);
            }

            await apiService.waitForTx(stakeTx.id);

            this.updateEmptyPerches(this.state.address);
            this.updateDucks(this.state.address);
            this.setState({
                disableSelectDuckForPerch: false,
                perchModal: false,
            });
            const duckName = ducksService.getDuckParametersFromGenotype(genotype).duckDetails.name;
            showSuccessMessage(this.props.t, 'portfolio.sent_to_farming', {
                duckName,
            });
        } catch (e) {
            transactionService.handleException(e, ({ message }) => showErrorMessage(this.props.t, message, e));
            this.setState({
                disableSelectDuckForPerch: false,
                isVPerch: false,
            });
        }
    };

    selectTurtleForBeach = async (genotype, assetId) => {
        this.setState({
            disableSelectTurtleForBeach: true,
        });
        try {
            let stakeTx = await authService.stakeTurtleNFT(this.props.auth.type, assetId, this.props.extraFee);

            if (typeof stakeTx === 'string') {
                stakeTx = JSON.parse(stakeTx);
            }

            await apiService.waitForTx(stakeTx.id);

            this.updateEmptyPerches(this.state.address);
            this.updateDucks(this.state.address);
            this.setState({
                disableSelectTurtleForBeach: false,
                perchModal: false,
            });
            const turtleName = turtlesService.getAnimalParametersFromGenotype(genotype).animalDetails.name;
            showSuccessMessage(this.props.t, 'portfolio.sent_to_farming', {
                turtleName,
            });
        } catch (e) {
            transactionService.handleException(e, ({ message }) => showErrorMessage(this.props.t, message, e));
            this.setState({
                disableSelectTurtleForBeach: false,
            });
        }
    };

    selectCanineForDocking = async (genotype, assetId) => {
        this.setState({
            disableSelectTurtleForBeach: true,
        });
        try {
            let stakeTx =
                this.state.selectCanineForDockingColor &&
                (await authService.stakeAnimalNFT(
                    this.props.auth.type,
                    assetId,
                    this.props.extraFee,
                    AnimalType.CANINES,
                    this.state.selectCanineForDockingColor,
                ));

            if (typeof stakeTx === 'string') {
                stakeTx = JSON.parse(stakeTx);
            }

            await apiService.waitForTx(stakeTx.id);

            this.updateEmptyPerches(this.state.address);
            this.updateDucks(this.state.address);
            this.setState({
                disableSelectCanineForDocking: false,
                perchModal: false,
            });
            const turtleName = turtlesService.getAnimalParametersFromGenotype(genotype).animalDetails.name;
            showSuccessMessage(this.props.t, 'portfolio.sent_to_farming', {
                turtleName,
            });
        } catch (e) {
            transactionService.handleException(e, ({ message }) => showErrorMessage(this.props.t, message, e));
            this.setState({
                disableSelectCanineForDocking: false,
            });
        }
    };

    selectFelineForBattleground = async (genotype, assetId) => {
        this.setState({
            disableSelectFelineForBattleground: true,
        });
        try {
            let stakeTx =
                this.state.selectFelineForBattlegroundColor &&
                (await authService.stakeAnimalNFT(
                    this.props.auth.type,
                    assetId,
                    this.props.extraFee,
                    AnimalType.FELINES,
                    this.state.selectFelineForBattlegroundColor,
                ));

            if (typeof stakeTx === 'string') {
                stakeTx = JSON.parse(stakeTx);
            }

            await apiService.waitForTx(stakeTx.id);

            this.updateEmptyPerches(this.state.address);
            this.updateDucks(this.state.address);
            this.setState({
                disableSelectFelineForBattleground: false,
                perchModal: false,
            });
            const turtleName = turtlesService.getAnimalParametersFromGenotype(genotype).animalDetails.name;
            showSuccessMessage(this.props.t, 'portfolio.sent_to_farming', {
                turtleName,
            });
        } catch (e) {
            transactionService.handleException(e, ({ message }) => showErrorMessage(this.props.t, message, e));
            this.setState({
                disableSelectFelineForBattleground: false,
            });
        }
    };

    selectMutantForMutarium = async (genotype, assetId) => {
        this.setState({
            disableSelectMutantForMutarium: true,
        });
        try {
            let stakeTx = await authService.stakeMutantNFT(this.props.auth.type, assetId, this.props.extraFee);

            if (typeof stakeTx === 'string') {
                stakeTx = JSON.parse(stakeTx);
            }

            await apiService.waitForTx(stakeTx.id);

            this.updateEmptyPerches(this.state.address);
            this.updateDucks(this.state.address);
            this.setState({
                disableSelectMutantForMutarium: false,
                mutariumModal: false,
            });
            const mutantName = mutantsService.getMutantParametersFromGenotype(genotype).mutantInfo.name;
            showSuccessMessage(this.props.t, 'portfolio.sent_to_farming', {
                mutantName,
            });
        } catch (e) {
            transactionService.handleException(e, ({ message }) => showErrorMessage(this.props.t, message, e));
            this.setState({
                disableSelectMutantForMutarium: false,
            });
        }
    };

    selectDuckForArGlasses = async (genotype, assetId) => {
        this.setState({
            disableSelectDuckForArGlasses: true,
        });
        try {
            let stakeTx = await authService.lockDuckForHunt(this.props.auth.type, assetId, this.props.extraFee);

            if (typeof stakeTx === 'string') {
                stakeTx = JSON.parse(stakeTx);
            }

            await apiService.waitForTx(stakeTx.id);

            this.updateAvailableArGlasses(this.state.address);
            this.updateDucks(this.state.address);
            this.setState({
                disableSelectDuckForArGlasses: false,
                arModal: false,
            });
            const duckName = ducksService.getDuckParametersFromGenotype(genotype).duckDetails.name;
            showSuccessMessage(this.props.t, 'portfolio.sent_to_duck_hunt', {
                duckName,
            });
        } catch (e) {
            transactionService.handleException(e, ({ message }) => showErrorMessage(this.props.t, message, e));
            this.setState({
                disableSelectDuckForArGlasses: false,
            });
        }
    };

    selectDuckForMantle = async (genotype: string, duckId: string) => {
        this.setState({
            disableSelectDuckForMantle: true,
        });
        try {
            let stakeTx = await authService.putOnArtefact(
                this.props.auth.type,
                duckId,
                this.state.selectedMantleId,
                this.props.extraFee,
            );

            if (typeof stakeTx === 'string') {
                stakeTx = JSON.parse(stakeTx);
            }

            await apiService.waitForTx(stakeTx.id);

            this.updateFreeMantles(this.state.address);
            this.updateDucks(this.state.address);
            this.setState({
                disableSelectDuckForMantle: false,
                mantleModal: false,
            });
            const duckName = ducksService.getDuckParametersFromGenotype(genotype).duckDetails.name;
            showSuccessMessage(this.props.t, 'portfolio.sent_to_wars', {
                duckName,
            });
        } catch (e) {
            transactionService.handleException(e, ({ message }) => showErrorMessage(this.props.t, message, e));
            this.setState({
                disableSelectDuckForMantle: false,
            });
        }
    };

    useShakeItItem = async (itemId: string) => {
        const { auth } = this.props;
        try {
            const { waitForTransaction } = await transactionService.invokeAuthService(
                authService.startShakeIt,
                auth.type,
                itemId,
                this.props.extraFee,
            );
            showSuccessMessage(this.props.t, 'common.loading');
            await waitForTransaction();
            window.history.replaceState(null, '', generatePath(ROUTES.SHAKEIT, { nftId: itemId }));
        } catch (e) {
            transactionService.handleException(e, ({ message }) => showErrorMessage(this.props.t, message, e));
        }
    };

    useMutariumArtefactHandler = async (itemId: string) => {
        const { auth } = this.props;

        try {
            const { waitForTransaction } = await transactionService.invokeAuthService(
                authService.redeemMutuarium,
                auth.type,
                itemId,
                this.props.extraFee,
            );
            await waitForTransaction();
            showSuccessMessage(this.props.t, 'Mutarium Activated!');
        } catch (e) {
            transactionService.handleException(e, ({ message }) => showErrorMessage(this.props.t, message, e));
        }
    };

    commonSelectArtefactForArtefact =
        (
            authServiceMethod: (
                authType: string,
                dupliArtefactId: string,
                artefactId: string,
                eggPayment,
                extraFee,
            ) => any,
            messageKey: string,
        ) =>
        async (dupliArtefact: IArtefact, artefact: IArtefact) => {
            const { auth } = this.props;
            const { waitForTransaction } = await transactionService.invokeAuthService(
                authServiceMethod,
                auth.type,
                dupliArtefact.assetId,
                artefact.assetId,
                this.props.duplicatorFee,
                this.props.extraFee,
            );
            await waitForTransaction();

            this.updateDucks(this.state.address);
            this.updateLootBoxes(this.state.address);

            this.setState({
                showSelectArtefactForArtifactModal: false,
            });

            showSuccessMessage(this.props.t, messageKey, {
                artefactName: artefact.type,
            });
        };

    commonSelectDuckForArtefact =
        (
            authServiceMethod: (authType: string, duckId: string, artefactId: string, extraFee) => any,
            messageKey: string,
        ) =>
        async (artefact: IArtefact, duck: IDuckDetailsV2) => {
            const { auth } = this.props;

            const { waitForTransaction } = await transactionService.invokeAuthService(
                authServiceMethod,
                auth.type,
                duck.assetId,
                artefact.assetId,
                this.props.extraFee,
            );
            await waitForTransaction();

            this.updateDucks(this.state.address);
            this.updateLootBoxes(this.state.address);

            this.setState({
                showSelectDuckForArtifactModal: false,
            });

            showSuccessMessage(this.props.t, messageKey, {
                duckName: duck.name,
            });
        };

    commonSelectDuckForPotion =
        (authServiceMethod: (authType, animalId: duckId, type, artefactId, potionFee) => any, messageKey: string) =>
        async (artefact: IArtefact, duck: IDuckDetailsV2) => {
            const { auth } = this.props;

            const { waitForTransaction } = await transactionService.invokeAuthService(
                authServiceMethod,
                auth.type,
                duck.assetId,
                '',
                artefact.assetId,
                this.props.potionFee,
            );
            await waitForTransaction();

            this.updateDucks(this.state.address);
            this.updateLootBoxes(this.state.address);

            this.setState({
                showSelectDuckForArtifactModal: false,
            });

            showSuccessMessage(this.props.t, messageKey, {
                duckName: duck.name,
            });
        };

    selectDuckForMirrorArtefact = this.commonSelectDuckForArtefact(authService.copyDuck, 'portfolio.duck_cloned');

    selectArtefactForDupliArtefact = this.commonSelectArtefactForArtefact(
        authService.copyArtefact,
        'portfolio.artefact_copied',
    );

    selectDuckForMutationArtefact = this.commonSelectDuckForArtefact(
        authService.addArtefactToDuck,
        'portfolio.duck_dressed',
    );

    selectDuckForWearableArtefact = this.commonSelectDuckForArtefact(
        authService.wearItemToDuck,
        'portfolio.duck_dressed',
    );

    selectDuckForPotion = this.commonSelectDuckForPotion(authService.usePotion, 'portfolio.duck_potion');

    selectDuckForArtifact = async (artefact: IArtefact, duck: IDuckDetailsV2) => {
        this.setState({
            disableSelectDuckForArtefact: true,
        });

        try {
            if (artefact.type === 'ART-MIRROR') {
                await this.selectDuckForMirrorArtefact(artefact, duck);
            } else if (artefact.type === 'ART-XHAT' || artefact.type === 'ART-POMP') {
                await this.selectDuckForMutationArtefact(artefact, duck);
            } else if (artefact.type === 'ART-POTION') {
                await this.selectDuckForPotion(artefact, duck);
            } else if (Object.keys(WEARABLE_ITEM_GROUP).includes(artefact.type)) {
                await this.selectDuckForWearableArtefact(artefact, duck);
            }
        } catch (e) {
            transactionService.handleException(e, ({ message }) => showErrorMessage(this.props.t, message));
        }

        this.setState({
            disableSelectDuckForArtefact: false,
        });
    };

    selectArtefactForArtifact = async (artefact: IArtefact, selectedArtefact: IArtefact) => {
        this.setState({
            disableSelectArtefactForArtefact: true,
        });

        try {
            if (artefact.type === 'ART-ITEM_DUPLI') {
                await this.selectArtefactForDupliArtefact(artefact, selectedArtefact);
            }
        } catch (e) {
            transactionService.handleException(e, ({ message }) => showErrorMessage(this.props.t, message));
        }

        this.setState({
            disableSelectArtefactForArtefact: false,
        });
    };

    useArtefact = async (artefact: IArtefact) => {
        if (artefactService.isUsableOnDuck(artefact.type) || artefactService.isWearable(artefact.type)) {
            return this.setState({
                showSelectDuckForArtifactModal: true,
                selectedArtefact: artefact,
            });
        }
        if (artefactService.isUsableOnAccount(artefact.type)) {
            return this.removeOneArtefact(artefact.assetId);
        }

        if (artefactService.isUsableOnArtefact(artefact.type)) {
            return this.setState({
                showSelectArtefactForArtifactModal: true,
                selectedArtefact: artefact,
            });
        }

        if (artefactService.isStakeable(artefact.type)) {
            return this.updateOneArtefact(artefact.assetId);
        }

        if (artefactService.isShakeable(artefact.name)) {
            return this.useShakeItItem(artefact.assetId);
        }

        if (artefactService.isMutarium(artefact.name)) {
            return this.useMutariumArtefactHandler(artefact.assetId);
        }
    };

    setOrderBy(type) {
        this.setState(
            ({ orderBy, orderByAsc }) => ({
                orderBy: type,
                orderByAsc: orderBy === type ? !orderByAsc : true,
            }),
            () => {
                this.injectHuntParams();
            },
        );
    }

    isPortfolioEmpty(): boolean {
        return !!this.state.loaded && Object.values(this.state.items).every((items) => items.length === 0);
    }

    isUserPortfolio(): boolean {
        return this.props.auth && this.props.auth.address && this.props.auth.address === this.state.address;
    }

    reduceListItemsFarming = (arrayItems): Array<{ color: string; count: number }> => {
        const reducedItemsArray: Array<{ color: string; count: number }> = Object.values(
            arrayItems.reduce((obj, item) => {
                const color = item.color;
                // eslint-disable-next-line no-param-reassign
                obj[color] = obj[color] || { color, count: 0 };
                // eslint-disable-next-line no-param-reassign
                obj[color].count++;
                return obj;
            }, {}),
        );
        return reducedItemsArray;
    };

    reduceListItemsWar = (arrayItems: ItemWarArray[]): ItemWarArray[] => {
        const reducedItemsArray = Object.values(
            arrayItems.reduce((obj, item) => {
                const level = item.level;
                const artefactId = item.artefactId;
                const invested = item.invested;
                const type = item.type;
                const status = item.status;
                const artefact = { id: item.artefactId, level: item.level };
                // eslint-disable-next-line no-param-reassign
                obj[level] = obj[level] || { level, artefactId, invested, type, status, artefact, count: 0 };
                // eslint-disable-next-line no-param-reassign
                obj[level].count++;
                return obj;
            }, {}),
        ) as ItemWarArray[];

        return reducedItemsArray;
    };

    reduceListItemsArtifacts = (
        arrayItems: IArtefact[],
        excludedNames: string[] = [],
    ): Array<{
        item: IArtefact;
        count: number;
    }> => {
        const reducedItemsArray = Object.values(
            arrayItems.reduce((obj, item) => {
                const name = item.name;
                // eslint-disable-next-line no-param-reassign
                obj[name] = obj[name] || { item, count: 0 };
                // eslint-disable-next-line no-param-reassign
                obj[name].count++;
                return obj;
            }, {}),
        ) as Array<{
            item: IArtefact;
            count: number;
        }>;
        let finalArray: Array<{
            item: IArtefact;
            count: number;
        }> = [];
        finalArray = reducedItemsArray.filter((item) => !excludedNames.includes(item.item.name));

        for (const item of arrayItems) {
            if (excludedNames.includes(item.name)) {
                finalArray.push({ item, count: 0 });
            }
        }

        return finalArray.sort((a, b) => b.item.name.localeCompare(a.item.name));
    };

    onMantleUpgraded = () => {
        const address =
            this.props.match.params && this.props.match.params.address && this.props.match.params.address !== 'null'
                ? this.props.match.params.address
                : this.props.auth.address;
        this.updateDucks(address);
        this.updateFreeMantles(address);
    };

    async onLootBoxOpen(boxId: string) {
        try {
            let openTx = await authService.openLootBox(boxId, this.props.auth.type);

            if (typeof openTx === 'string') {
                openTx = JSON.parse(openTx);
            }
            ArtefactOpenModal.fire({
                txId: openTx.id,
                boxId,
                address: this.props.auth.address,
                afterOpen: () => this.updateLootBoxes(this.props.auth.address),
            });
        } catch (e) {
            transactionService.handleException(e, ({ message }) => showErrorMessage(this.props.t, message, e));
        }
    }

    render() {
        const {
            activeTab,
            address,
            currentPage,
            disableBuyBtn,
            disableSelectDuckForMantle,
            disableSelectDuckForPerch,
            disableSelectTurtleForBeach,
            disableSelectMutantForMutarium,
            disableSelectCanineForDocking,
            disableSelectFelineForBattleground,
            disableSelectDuckForArGlasses,
            hasFreePerch,
            items,
            loaded,
            mantleModal,
            orderBy,
            orderByAsc,
            pagesNumber,
            perchModal,
            beachModal,
            mutariumModal,
            dockingModal,
            battlegroundModal,
            selectedPerchColor,
            showBuyPerch,
            stats,
            arModal,
            artModal,
        } = this.state;
        const mantles = items[Tabs.Mantles];
        const allPete = items[Tabs.Pete];
        const arrayMantles = this.reduceListItemsWar(mantles);
        const numberOfArGlasses = items[Tabs.ArGlasses].length;
        const numberOfEmptyPerches = items[Tabs.Artefacts].reduce((accumulator, item) => {
            if (item.isPerch) {
                accumulator.push({ color: item.color, isPerch: true });
            }
            return accumulator;
        }, []);
        const arrayEmptyPerches: Array<{ color: string; count: number }> =
            this.reduceListItemsFarming(numberOfEmptyPerches);

        const numberOfEmptyVPerches = items[Tabs.Artefacts].reduce((accumulator, item) => {
            if (item.isVPerch) {
                accumulator.push({ color: item.color, isVPerch: true });
            }
            return accumulator;
        }, []);

        const arrayEmptyVPerches: Array<{ color: string; count: number }> =
            this.reduceListItemsFarming(numberOfEmptyVPerches);
        const numberOfEmptyBeaches = items[Tabs.Artefacts].reduce((accumulator, item) => {
            if (item.isBeach) {
                accumulator.push({ color: item.color, isBeach: true });
            }
            return accumulator;
        }, []);

        const arrayEmptyBeaches: Array<{ color: string; count: number }> =
            this.reduceListItemsFarming(numberOfEmptyBeaches);

        const numberOfEmptyDockings = items[Tabs.Artefacts].reduce((accumulator, item) => {
            if (item.isDocking) {
                accumulator.push({ color: item.color, isDocking: true });
            }
            return accumulator;
        }, []);

        const numberOfEmptyMutariums = items[Tabs.Artefacts].reduce((accumulator, item) => {
            if (item.isMutarium) {
                accumulator.push({ color: item.color, isMutarium: true });
            }
            return accumulator;
        }, []);

        const arrayEmptyMutariums: Array<{ color: string; count: number }> =
            this.reduceListItemsFarming(numberOfEmptyMutariums);
        const arrayEmptyDockings: Array<{ color: string; count: number }> =
            this.reduceListItemsFarming(numberOfEmptyDockings);

        const numberOfEmptyBattlegrounds = items[Tabs.Artefacts].reduce((accumulator, item) => {
            if (item.isBattleground) {
                accumulator.push({ color: item.color, isBattleground: true });
            }
            return accumulator;
        }, []);

        const arrayEmptyBattlegrounds: Array<{ color: string; count: number }> =
            this.reduceListItemsFarming(numberOfEmptyBattlegrounds);

        const LootBoxes = items[Tabs.LootBoxes].reduce((accumulator, item) => {
            if (item.isBox) {
                accumulator.push(item);
            }
            return accumulator;
        }, []);
        const Artefacts = items[Tabs.LootBoxes].reduce((accumulator, item) => {
            if (!item.isBox) {
                accumulator.push(item);
            }
            return accumulator;
        }, []);
        const arrayArtifacts = this.reduceListItemsArtifacts(Artefacts);
        const {
            auth,
            match: { params },
            t,
        } = this.props;

        const isCurrentUserPortfolio = this.isUserPortfolio();
        const isOtherPortfolioEmpty = this.isPortfolioEmpty() && !isCurrentUserPortfolio;
        const isUserPortfolioEmpty = this.isPortfolioEmpty() && isCurrentUserPortfolio;

        if (!loaded) {
            return <Preloader isFullSize />;
        }

        if (isUserPortfolioEmpty) {
            return <WelcomeView title={t('portfolio.empty.title')} />;
        }

        const itemsPerPage = getItemsPerPage({ activeTab });

        const itemsOnPage = getItemsOnPage({
            currentPage: currentPage[activeTab],
            items: items[activeTab],
            itemsPerPage,
            orderBy,
            orderByAsc,
            t,
        });

        const {
            selectDuckForPerchColor,
            selectTurtleForBeachColor,
            selectArtefactForItems,
            selectMutantForMutariumColor,
            selectCanineForDockingColor,
            selectFelineForBattlegroundColor,
        } = this.state;
        const ducksForSelectedPerch = getDucksForSelectedPerch({ items, selectDuckForPerchColor });
        const turtlesForSelectedBeach = getTurtlesForSelectedBeach({ items, selectTurtleForBeachColor });
        const caninesForSelectedDocking = getCaninesForSelectedDocking({ items, selectCanineForDockingColor });
        const felinesForSelectedBattleground = getFelinesForSelectedBattleground({
            items,
            selectFelineForBattlegroundColor,
        });
        const artefactsForSelectedItem = getArtefactsForSelectedItem({ Artefacts, selectArtefactForItems });
        const mutantsForSelectedMutarium = getMutantsForSelectedMutarium({ items, selectMutantForMutariumColor });
        const ducksForSelectedVPerch = ducksForSelectedPerch.filter((duck) => duck?.rarity > 60);
        const validateDuckList = () => (this.state.isVPerch ? ducksForSelectedVPerch : ducksForSelectedPerch);
        return (
            <div
                className={cn('duck-page', 'night-theme', 'portfolio', {
                    'portfolio--empty': isOtherPortfolioEmpty,
                })}
            >
                {showBuyPerch && (
                    <BuyPerchPage
                        selectedPerchColor={selectedPerchColor}
                        setSelectedPerchColor={this.setSelectedPerchColor}
                        items={items}
                        disableBuyBtn={disableBuyBtn}
                        toggleBuyPerch={this.toggleBuyPerch}
                        isFreePerch={hasFreePerch}
                        t={t}
                        auth={auth}
                    />
                )}

                {!showBuyPerch && (
                    <>
                        <TopBar address={address} items={items} loaded={loaded} stats={stats} activeTab={activeTab} />

                        <ContentWrapper className="portfolio-content">
                            {(!params || !params.address || params.address === 'null') &&
                                !auth.address &&
                                !auth.address && <Redirect to={ROUTES.LOGIN} />}

                            {!isOtherPortfolioEmpty && (
                                <Filters
                                    isASC={orderByAsc}
                                    activeTab={activeTab}
                                    address={address}
                                    items={items}
                                    orderBy={orderBy}
                                    setActiveTab={this.setActiveTab}
                                    setOrderBy={(type) => this.setOrderBy(type)}
                                />
                            )}

                            {isOtherPortfolioEmpty && (
                                <div className="portfolio-content-empty">
                                    <Trans i18nKey="portfolio.no_ducks_yet" />
                                </div>
                            )}

                            <CardsContainer>
                                {getTriggerBlocks({ props: this.props, state: this.state })}

                                {(activeTab === Tabs.AllDucks ||
                                    activeTab === Tabs.InWars ||
                                    activeTab === Tabs.InGames ||
                                    activeTab === Tabs.CanBreed) &&
                                    itemsOnPage.map((duck: IDuckDetailsLocked) => {
                                        const isDuckIdle =
                                            !duck.onSale &&
                                            !duck.inRental &&
                                            !duck.inWars &&
                                            !duck.onFarmingVegg &&
                                            !duck.onFarming &&
                                            !duck.inHunt;

                                        const onClickProps =
                                            isCurrentUserPortfolio && isDuckIdle
                                                ? {
                                                      onClick: async () => {
                                                          const href = getUrl(ROUTES.DUCK, {
                                                              nftId: duck.assetId,
                                                              tab: EDuckTabs.MAIN,
                                                          });
                                                          window.location.href = href;
                                                      },
                                                  }
                                                : duck.onFarming
                                                  ? {
                                                        onClick: async () => {
                                                            if (duck.onFarming === true) {
                                                                await this.claimRewardFunction(
                                                                    duck,
                                                                    false,
                                                                    duck.onFarming,
                                                                );
                                                            }
                                                        },
                                                    }
                                                  : {
                                                        onClick: async () => {
                                                            if (isCurrentUserPortfolio && duck.onFarmingVegg) {
                                                                await this.claimRewardFunction(
                                                                    duck,
                                                                    duck.onFarmingVegg,
                                                                    false,
                                                                );
                                                            }
                                                        },
                                                    };
                                        return <DuckV2 key={duck.assetId} params={duck} {...onClickProps} />;
                                    })}

                                {activeTab === Tabs.Artefacts && (
                                    <>
                                        {allPete.map((pete) => (
                                            <PeteCard key={pete.assetId} nft={pete} />
                                        ))}
                                        {numberOfArGlasses > 0 && (
                                            <ArGlasses
                                                key={String(0)}
                                                onClick={this.selectDuckForArClick}
                                                num={numberOfArGlasses}
                                            />
                                        )}
                                        {arrayMantles.map((artefact) => (
                                            <FreeMantle
                                                num={artefact.count}
                                                key={artefact.artefactId}
                                                artefact={artefact.artefact}
                                                onMantleUpgraded={this.onMantleUpgraded}
                                                onClick={
                                                    isCurrentUserPortfolio
                                                        ? () => this.selectDuckForMantleClick(artefact.artefactId)
                                                        : undefined
                                                }
                                            />
                                        ))}
                                        {arrayEmptyPerches.map((perch, idx) =>
                                            perch.count > 0 ? (
                                                <EmptyPerch
                                                    key={String(idx) + perch.color}
                                                    onClick={
                                                        isCurrentUserPortfolio
                                                            ? () => this.selectDuckForPerchClick(perch.color, false)
                                                            : undefined
                                                    }
                                                    color={perch.color}
                                                    num={perch.count}
                                                />
                                            ) : null,
                                        )}
                                        {arrayEmptyVPerches.map((perch, idx) =>
                                            perch.count > 0 ? (
                                                <EmptyPerch
                                                    key={String(idx) + perch.color}
                                                    onClick={
                                                        isCurrentUserPortfolio
                                                            ? () => this.selectDuckForPerchClick(perch.color, true)
                                                            : undefined
                                                    }
                                                    color={perch.color}
                                                    num={perch.count}
                                                    isVPerch
                                                />
                                            ) : null,
                                        )}
                                        {arrayEmptyBeaches.map((beach, idx) =>
                                            beach.count > 0 ? (
                                                <EmptyBeach
                                                    key={String(idx) + beach.color}
                                                    onClick={
                                                        isCurrentUserPortfolio
                                                            ? () => this.selectTurtleForBeachClick(beach.color)
                                                            : undefined
                                                    }
                                                    color={beach.color}
                                                    num={beach.count}
                                                />
                                            ) : null,
                                        )}
                                        {arrayEmptyMutariums.map((mutarium, idx) =>
                                            mutarium.count > 0 ? (
                                                <EmptyMutarium
                                                    key={String(idx) + mutarium.color}
                                                    onClick={
                                                        isCurrentUserPortfolio
                                                            ? () => this.selectMutantForMutariumClick(mutarium.color)
                                                            : undefined
                                                    }
                                                    color={mutarium.color}
                                                    num={mutarium.count}
                                                />
                                            ) : null,
                                        )}

                                        {arrayEmptyDockings.map((docking, idx) =>
                                            docking.count > 0 ? (
                                                <EmptyStakingItem
                                                    key={String(idx) + docking.color}
                                                    onClick={
                                                        isCurrentUserPortfolio
                                                            ? () => this.selectCanineForDockingClick(docking.color)
                                                            : undefined
                                                    }
                                                    color={docking.color}
                                                    num={docking.count}
                                                    animalType={AnimalType.CANINES}
                                                />
                                            ) : null,
                                        )}
                                        {arrayEmptyBattlegrounds.map((battleground, idx) =>
                                            battleground.count > 0 ? (
                                                <EmptyStakingItem
                                                    key={String(idx) + battleground.color}
                                                    onClick={
                                                        isCurrentUserPortfolio
                                                            ? () =>
                                                                  this.selectFelineForBattlegroundClick(
                                                                      battleground.color,
                                                                  )
                                                            : undefined
                                                    }
                                                    color={battleground.color}
                                                    num={battleground.count}
                                                    animalType={AnimalType.FELINES}
                                                />
                                            ) : null,
                                        )}
                                        {LootBoxes.map((item) => (
                                            <LootBox
                                                key={item.boxId}
                                                onClick={
                                                    isCurrentUserPortfolio
                                                        ? () => this.onLootBoxOpen(item.boxId)
                                                        : undefined
                                                }
                                            />
                                        ))}
                                        {arrayArtifacts.map((artefact) => {
                                            if (
                                                process.env.NODE_ENV !== 'production' &&
                                                !Object.keys(ITEM_GROUP).some((item) => item === artefact.item.name)
                                            )
                                                return; // Prevents items that were minted incorrectly or that were not added to the items array from being entered.

                                            return (
                                                <AbstractArtefact
                                                    artefact={artefact.item}
                                                    key={artefact.item.assetId}
                                                    onClick={() =>
                                                        artefact.count === 1
                                                            ? this.useArtefact(artefact.item)
                                                            : this.selectArtefactForItemsClick(artefact.item)
                                                    }
                                                    footerButtonText={
                                                        artefact.count === 1 ? t('artefact.use') : t('artefact.more')
                                                    }
                                                    num={artefact.count}
                                                />
                                            );
                                        })}

                                        <Modal isOpen={perchModal} size="lg" toggle={this.togglePerchModal}>
                                            <ModalHeader toggle={this.togglePerchModal}>
                                                <Trans i18nKey="portfolio.select_duck_for_farming" />
                                            </ModalHeader>

                                            <ModalBody>
                                                <CardsContainer>
                                                    {validateDuckList().map((duck: IDuckDetailsLocked) => (
                                                        <DuckV2
                                                            withoutLink
                                                            withoutGeneration
                                                            key={duck.assetId}
                                                            disabled={disableSelectDuckForPerch}
                                                            buttonText="Select"
                                                            params={duck}
                                                            {...(!disableSelectDuckForPerch && {
                                                                onClick: () =>
                                                                    this.selectDuckForPerch(duck.name, duck.assetId),
                                                            })}
                                                        />
                                                    ))}
                                                </CardsContainer>

                                                {ducksForSelectedPerch.length === 0 && (
                                                    <Alert color="warning text-center">
                                                        <Trans i18nKey="portfolio.no_duck_with_same_color" />
                                                    </Alert>
                                                )}
                                            </ModalBody>

                                            <ModalFooter>
                                                <Button color="yellow" size="lg" onClick={this.togglePerchModal}>
                                                    <Trans i18nKey="common.close" />
                                                </Button>
                                            </ModalFooter>
                                        </Modal>

                                        <Modal isOpen={artModal} size="lg" toggle={this.toggleArtItemsModal}>
                                            <ModalHeader toggle={this.toggleArtItemsModal}>
                                                <Trans i18nKey="portfolio.select_artefact_to_use" />
                                            </ModalHeader>

                                            <ModalBody>
                                                <CardsContainer>
                                                    {artefactsForSelectedItem.map((artefact) => (
                                                        <Artefact
                                                            key={artefact.assetId}
                                                            artefact={artefact}
                                                            onUse={
                                                                isCurrentUserPortfolio ? this.useArtefact : undefined
                                                            }
                                                        />
                                                    ))}
                                                </CardsContainer>
                                            </ModalBody>

                                            <ModalFooter>
                                                <Button color="yellow" size="lg" onClick={this.toggleArtItemsModal}>
                                                    <Trans i18nKey="common.close" />
                                                </Button>
                                            </ModalFooter>
                                        </Modal>

                                        <Modal isOpen={beachModal} size="lg" toggle={this.toggleBeachModal}>
                                            <ModalHeader toggle={this.toggleBeachModal}>
                                                <Trans i18nKey="portfolio.select_turtle_for_farming" />
                                            </ModalHeader>

                                            <ModalBody>
                                                <CardsContainer>
                                                    {turtlesForSelectedBeach.map((turtle: ITurtleDetailsLocked) => (
                                                        <Turtle
                                                            withoutLink
                                                            withoutGeneration
                                                            key={turtle.assetId}
                                                            disabled={disableSelectTurtleForBeach}
                                                            buttonText="Select"
                                                            params={turtle}
                                                            {...(!disableSelectTurtleForBeach && {
                                                                onClick: () =>
                                                                    this.selectTurtleForBeach(
                                                                        turtle.name,
                                                                        turtle.assetId,
                                                                    ),
                                                            })}
                                                        />
                                                    ))}
                                                </CardsContainer>

                                                {turtlesForSelectedBeach.length === 0 && (
                                                    <Alert color="warning text-center">
                                                        <Trans i18nKey="portfolio.no_turtles_with_same_color" />
                                                    </Alert>
                                                )}
                                            </ModalBody>

                                            <ModalFooter>
                                                <Button color="yellow" size="lg" onClick={this.togglePerchModal}>
                                                    <Trans i18nKey="common.close" />
                                                </Button>
                                            </ModalFooter>
                                        </Modal>

                                        <Modal isOpen={mutariumModal} size="lg" toggle={this.toggleMutariumModal}>
                                            <ModalHeader toggle={this.toggleMutariumModal}>
                                                <Trans i18nKey="portfolio.select_mutant_for_farming" />
                                            </ModalHeader>

                                            <ModalBody>
                                                <CardsContainer>
                                                    {mutantsForSelectedMutarium.map((mutant: IMutantDetailsLocked) => (
                                                        <Mutant
                                                            withoutLink
                                                            withoutGeneration
                                                            key={mutant.assetId}
                                                            disabled={disableSelectMutantForMutarium}
                                                            buttonText="Select"
                                                            params={mutant}
                                                            {...(!disableSelectMutantForMutarium && {
                                                                onClick: () =>
                                                                    this.selectMutantForMutarium(
                                                                        mutant.name,
                                                                        mutant.assetId,
                                                                    ),
                                                            })}
                                                        />
                                                    ))}
                                                </CardsContainer>
                                                {mutantsForSelectedMutarium.length === 0 && (
                                                    <Alert color="warning text-center">
                                                        <Trans i18nKey="portfolio.no_mutants_with_same_color" />
                                                    </Alert>
                                                )}
                                            </ModalBody>

                                            <ModalFooter>
                                                <Button color="yellow" size="lg" onClick={this.toggleMutariumModal}>
                                                    <Trans i18nKey="common.close" />
                                                </Button>
                                            </ModalFooter>
                                        </Modal>

                                        <Modal isOpen={dockingModal} size="lg" toggle={this.toggleDockingModal}>
                                            <ModalHeader toggle={this.toggleDockingModal}>
                                                {t('portfolio.select_animal_for_farming', {
                                                    animalType: singularize(t('animals.canines')),
                                                })}
                                            </ModalHeader>

                                            <ModalBody>
                                                <CardsContainer>
                                                    {caninesForSelectedDocking.map((animal: IAnimalDetailsLocked) => (
                                                        <Animal
                                                            animal={AnimalType.CANINES}
                                                            withoutLink
                                                            withoutGeneration
                                                            key={animal.assetId}
                                                            disabled={disableSelectCanineForDocking}
                                                            buttonText="Select"
                                                            params={animal}
                                                            {...(!disableSelectCanineForDocking && {
                                                                onClick: () =>
                                                                    this.selectCanineForDocking(
                                                                        animal.name,
                                                                        animal.assetId,
                                                                    ),
                                                            })}
                                                        />
                                                    ))}
                                                </CardsContainer>
                                                {caninesForSelectedDocking.length === 0 && (
                                                    <Alert color="warning text-center">
                                                        {t('portfolio.no_animals_with_same_color', {
                                                            animalType: t('animals.canines').toLowerCase(),
                                                        })}
                                                    </Alert>
                                                )}
                                            </ModalBody>

                                            <ModalFooter>
                                                <Button color="yellow" size="lg" onClick={this.toggleDockingModal}>
                                                    <Trans i18nKey="common.close" />
                                                </Button>
                                            </ModalFooter>
                                        </Modal>
                                        <Modal
                                            isOpen={battlegroundModal}
                                            size="lg"
                                            toggle={this.toggleBattlegroundModal}
                                        >
                                            <ModalHeader toggle={this.toggleBattlegroundModal}>
                                                {t('portfolio.select_animal_for_farming', {
                                                    animalType: singularize(t('animals.felines')),
                                                })}
                                            </ModalHeader>

                                            <ModalBody>
                                                <CardsContainer>
                                                    {felinesForSelectedBattleground.map(
                                                        (animal: IAnimalDetailsLocked) => (
                                                            <Animal
                                                                animal={AnimalType.FELINES}
                                                                withoutLink
                                                                withoutGeneration
                                                                key={animal.assetId}
                                                                disabled={disableSelectFelineForBattleground}
                                                                buttonText="Select"
                                                                params={animal}
                                                                {...(!disableSelectFelineForBattleground && {
                                                                    onClick: () =>
                                                                        this.selectFelineForBattleground(
                                                                            animal.name,
                                                                            animal.assetId,
                                                                        ),
                                                                })}
                                                            />
                                                        ),
                                                    )}
                                                </CardsContainer>

                                                {felinesForSelectedBattleground.length === 0 && (
                                                    <Alert color="warning text-center">
                                                        {t('portfolio.no_animals_with_same_color', {
                                                            animalType: t('animals.felines').toLowerCase(),
                                                            stakingItem: t('battleground.name').toLowerCase(),
                                                        })}
                                                    </Alert>
                                                )}
                                            </ModalBody>

                                            <ModalFooter>
                                                <Button color="yellow" size="lg" onClick={this.toggleDockingModal}>
                                                    <Trans i18nKey="common.close" />
                                                </Button>
                                            </ModalFooter>
                                        </Modal>

                                        {this.state.selectedArtefact &&
                                            (artefactService.isUsableOnArtefact(this.state.selectedArtefact.type) ? (
                                                <SelectArtefactForArtefactModal
                                                    artefact={this.state.selectedArtefact}
                                                    artefacts={Artefacts}
                                                    isOpen={this.state.showSelectArtefactForArtifactModal}
                                                    disableForm={this.state.disableSelectArtefactForArtefact}
                                                    onSelect={this.selectArtefactForArtifact}
                                                    onClose={this.closeSelectArtefactForArtifactModal}
                                                />
                                            ) : (
                                                <SelectDuckForArtefactModal
                                                    artefact={this.state.selectedArtefact}
                                                    ducks={this.state.availableDucks}
                                                    isOpen={this.state.showSelectDuckForArtifactModal}
                                                    disableForm={this.state.disableSelectDuckForArtefact}
                                                    onSelect={this.selectDuckForArtifact}
                                                    onClose={this.closeSelectDuckForArtifactModal}
                                                />
                                            ))}

                                        <Modal isOpen={arModal} size="lg" toggle={this.toggleArGlassesModal}>
                                            <ModalHeader toggle={this.toggleArGlassesModal}>
                                                <Trans i18nKey="portfolio.select_duck_for_hunt" />
                                            </ModalHeader>

                                            <ModalBody>
                                                <Alert color="warning">
                                                    Please note: ducks locked for Duck Hunt can be unlocked only after 7
                                                    days!
                                                </Alert>

                                                <CardsContainer>
                                                    {this.state.availableDucks.map((duck: IDuckDetailsV2) => (
                                                        <DuckV2
                                                            withoutLink
                                                            withoutGeneration
                                                            key={duck.assetId}
                                                            disabled={disableSelectDuckForArGlasses}
                                                            buttonText="Select"
                                                            params={duck}
                                                            {...(!disableSelectDuckForArGlasses && {
                                                                onClick: () =>
                                                                    this.selectDuckForArGlasses(
                                                                        duck.name,
                                                                        duck.assetId,
                                                                    ),
                                                            })}
                                                        />
                                                    ))}
                                                </CardsContainer>

                                                {this.state.availableDucks.length === 0 && (
                                                    <Alert color="warning text-center">
                                                        <Trans i18nKey="portfolio.no_duck_with_same_color" />
                                                    </Alert>
                                                )}
                                            </ModalBody>

                                            <ModalFooter>
                                                <Button color="secondary" size="lg" onClick={this.togglePerchModal}>
                                                    <Trans i18nKey="common.close" />
                                                </Button>
                                            </ModalFooter>
                                        </Modal>
                                    </>
                                )}

                                {isCurrentUserPortfolio && (
                                    <Modal isOpen={mantleModal} size="lg" toggle={this.toggleMantleModal}>
                                        <ModalHeader toggle={this.toggleMantleModal}>
                                            <Trans i18nKey="portfolio.select_duck_for_wars" />
                                        </ModalHeader>

                                        <ModalBody>
                                            <CardsContainer>
                                                {this.state.availableDucks.map((duck: IDuckDetailsV2) => (
                                                    <DuckV2
                                                        withoutGeneration
                                                        withoutLink
                                                        key={duck.assetId}
                                                        disabled={disableSelectDuckForMantle}
                                                        params={duck}
                                                        {...(!disableSelectDuckForMantle && {
                                                            onClick: () =>
                                                                this.selectDuckForMantle(duck.name, duck.assetId),
                                                        })}
                                                    />
                                                ))}
                                            </CardsContainer>

                                            {this.state.availableDucks.length === 0 && (
                                                <Alert color="warning text-center">
                                                    <Trans i18nKey="portfolio.no_free_ducks" />
                                                </Alert>
                                            )}
                                        </ModalBody>

                                        <ModalFooter>
                                            <Button color="yellow" size="lg" onClick={this.toggleMantleModal}>
                                                <Trans i18nKey="common.close" />
                                            </Button>
                                        </ModalFooter>
                                    </Modal>
                                )}

                                {activeTab === Tabs.OnSale &&
                                    itemsOnPage.map((duck: IDuckDetailsV2) => (
                                        <DuckV2 key={duck.assetId} params={duck} />
                                    ))}

                                {activeTab === Tabs.OnFarming &&
                                    itemsOnPage.map((duck: IDuckDetailsV2) => (
                                        <DuckV2
                                            key={duck.assetId}
                                            disabled={!(auth && auth.address && address === auth.address)}
                                            params={duck}
                                            onClick={
                                                isCurrentUserPortfolio
                                                    ? () => this.claimRewardFunction(duck, false, true)
                                                    : undefined
                                            }
                                        />
                                    ))}

                                {activeTab === Tabs.OnVeggFarming &&
                                    itemsOnPage.map((duck: IDuckDetailsV2) => (
                                        <DuckV2
                                            key={duck.assetId}
                                            disabled={!(auth && auth.address && address === auth.address)}
                                            params={duck}
                                            onClick={
                                                isCurrentUserPortfolio
                                                    ? () => this.claimRewardFunction(duck, true, false)
                                                    : undefined
                                            }
                                        />
                                    ))}
                                {activeTab === Tabs.DucksIdle &&
                                    itemsOnPage.map((duck: IDuckDetailsV2) => (
                                        <DuckV2
                                            key={duck.assetId}
                                            disabled={!(auth && auth.address && address === auth.address)}
                                            params={duck}
                                            onClick={
                                                isCurrentUserPortfolio
                                                    ? async () => {
                                                          const href = getUrl(ROUTES.DUCK, {
                                                              nftId: duck.assetId,
                                                              tab: EDuckTabs.MAIN,
                                                          });
                                                          window.location.href = href;
                                                      }
                                                    : undefined
                                            }
                                        />
                                    ))}
                                {activeTab === Tabs.TurtlesOnSale &&
                                    itemsOnPage.map((turtle: ITurtleDetailsLocked) => (
                                        <Turtle key={turtle.assetId} params={turtle} />
                                    ))}
                                {(activeTab === Tabs.Turtles ||
                                    activeTab === Tabs.TurtlesCanBreed ||
                                    activeTab === Tabs.TurtlesIdle) &&
                                    itemsOnPage.map((turtle: ITurtleDetailsLocked) => (
                                        <Turtle
                                            key={turtle.assetId}
                                            disabled={!(auth && auth.address && address === auth.address)}
                                            params={turtle}
                                            {...(isCurrentUserPortfolio &&
                                                turtle.onFarming && {
                                                    onClick: () => this.claimRewardFunction(turtle, false, false),
                                                })}
                                        />
                                    ))}

                                {activeTab === Tabs.TurtlesOnFarming &&
                                    itemsOnPage.map((turtle: ITurtleDetailsLocked) => (
                                        <Turtle
                                            key={turtle.assetId}
                                            disabled={!(auth && auth.address && address === auth.address)}
                                            params={turtle}
                                            onClick={
                                                isCurrentUserPortfolio
                                                    ? () => this.claimRewardFunction(turtle, false, true)
                                                    : undefined
                                            }
                                        />
                                    ))}
                                {activeTab === Tabs.Mutants &&
                                    itemsOnPage.map((mutant: IMutantDetailsLocked) => (
                                        <Mutant
                                            key={mutant.assetId}
                                            disabled={!(auth && auth.address && address === auth.address)}
                                            params={mutant}
                                            onClick={
                                                isCurrentUserPortfolio && mutant.onFarming
                                                    ? () => this.claimMutantRewardFunction(mutant.assetId)
                                                    : undefined
                                            }
                                        />
                                    ))}
                                {activeTab === Tabs.MutantsOnFarming &&
                                    itemsOnPage.map((mutant: IMutantDetailsLocked) => (
                                        <Mutant
                                            key={mutant.assetId}
                                            disabled={!(auth && auth.address && address === auth.address)}
                                            params={mutant}
                                            onClick={
                                                isCurrentUserPortfolio && mutant.onFarming
                                                    ? () => this.claimMutantRewardFunction(mutant.assetId)
                                                    : undefined
                                            }
                                        />
                                    ))}
                                {activeTab === Tabs.MutantsOnSale &&
                                    itemsOnPage.map((mutant: IMutantDetailsV2) => (
                                        <Mutant
                                            key={mutant.assetId}
                                            disabled={!(auth && auth.address && address === auth.address)}
                                            params={mutant}
                                        />
                                    ))}
                                {activeTab === Tabs.MutantsIdle &&
                                    itemsOnPage.map((mutant: IMutantDetailsV2) => (
                                        <Mutant
                                            key={mutant.assetId}
                                            disabled={!(auth && auth.address && address === auth.address)}
                                            params={mutant}
                                            onClick={
                                                isCurrentUserPortfolio
                                                    ? () => this.claimMutantRewardFunction(mutant.assetId)
                                                    : undefined
                                            }
                                        />
                                    ))}
                                {activeTab === Tabs.Rebirths &&
                                    itemsOnPage.map((rebirth: { assetId: string; animalType: AnimalType }) => (
                                        <RebirthGates
                                            key={rebirth.assetId}
                                            assetId={rebirth.assetId}
                                            animalType={rebirth.animalType}
                                        />
                                    ))}
                                {activeTab === Tabs.RebirthsDucks &&
                                    itemsOnPage.map((rebirth: { assetId: string }) => (
                                        <RebirthGates
                                            key={rebirth.assetId}
                                            assetId={rebirth.assetId}
                                            animalType={AnimalType.DUCKS}
                                        />
                                    ))}
                                {activeTab === Tabs.RebirthsTurtles &&
                                    itemsOnPage.map((rebirth: { assetId: string }) => (
                                        <RebirthGates
                                            key={rebirth.assetId}
                                            assetId={rebirth.assetId}
                                            animalType={AnimalType.TURTLES}
                                        />
                                    ))}
                                {activeTab === Tabs.RebirthsCanines &&
                                    itemsOnPage.map((rebirth: { assetId: string }) => (
                                        <RebirthGates
                                            key={rebirth.assetId}
                                            assetId={rebirth.assetId}
                                            animalType={AnimalType.CANINES}
                                        />
                                    ))}
                                {activeTab === Tabs.RebirthsFelines &&
                                    itemsOnPage.map((rebirth: { assetId: string }) => (
                                        <RebirthGates
                                            key={rebirth.assetId}
                                            assetId={rebirth.assetId}
                                            animalType={AnimalType.FELINES}
                                        />
                                    ))}
                                {activeTab === Tabs.ShakeIt &&
                                    itemsOnPage.map((shakeIt: { assetId: string; type: string }) => (
                                        <ShakeItGates
                                            key={shakeIt.assetId}
                                            assetId={shakeIt.assetId}
                                            type={shakeIt.type}
                                        />
                                    ))}
                                {(activeTab === Tabs.BabyDucks ||
                                    activeTab === Tabs.GenesisDuckling ||
                                    activeTab === Tabs.BredDucklings) &&
                                    itemsOnPage.map((baby: Duckling) => (
                                        <DucklingCard key={baby.assetId} duckling={baby} />
                                    ))}
                                {activeTab === Tabs.CaninesOnSale &&
                                    itemsOnPage.map((animal: IAnimalDetailsLocked) => (
                                        <Animal animal={AnimalType.CANINES} key={animal.assetId} params={animal} />
                                    ))}
                                {(activeTab === Tabs.Canines ||
                                    activeTab === Tabs.CaninesCanBreed ||
                                    activeTab === Tabs.CaninesIdle) &&
                                    itemsOnPage.map((animal: IAnimalDetailsLocked) => (
                                        <Animal
                                            animal={AnimalType.CANINES}
                                            key={animal.assetId}
                                            disabled={!(auth && auth.address && address === auth.address)}
                                            params={animal}
                                            {...(isCurrentUserPortfolio &&
                                                animal.onFarming && {
                                                    onClick: async () =>
                                                        this.claimRewardFunction(
                                                            animal,
                                                            false,
                                                            true,
                                                            AnimalType.CANINES,
                                                        ),
                                                })}
                                        />
                                    ))}

                                {activeTab === Tabs.CaninesOnFarming &&
                                    itemsOnPage.map((animal: IAnimalDetailsLocked) => (
                                        <Animal
                                            animal={AnimalType.CANINES}
                                            key={animal.assetId}
                                            disabled={!(auth && auth.address && address === auth.address)}
                                            params={animal}
                                            onClick={
                                                isCurrentUserPortfolio
                                                    ? () =>
                                                          this.claimRewardFunction(
                                                              animal,
                                                              false,
                                                              true,
                                                              AnimalType.CANINES,
                                                          )
                                                    : undefined
                                            }
                                        />
                                    ))}
                                {activeTab === Tabs.FelinesOnSale &&
                                    itemsOnPage.map((animal: IAnimalDetailsLocked) => (
                                        <Animal animal={AnimalType.CANINES} key={animal.assetId} params={animal} />
                                    ))}
                                {(activeTab === Tabs.Felines ||
                                    activeTab === Tabs.FelinesCanBreed ||
                                    activeTab === Tabs.FelinesIdle) &&
                                    itemsOnPage.map((animal: IAnimalDetailsLocked) => (
                                        <Animal
                                            animal={AnimalType.FELINES}
                                            key={animal.assetId}
                                            disabled={!(auth && auth.address && address === auth.address)}
                                            params={animal}
                                            {...(isCurrentUserPortfolio &&
                                                animal.onFarming && {
                                                    onClick: () =>
                                                        this.claimRewardFunction(
                                                            animal,
                                                            false,
                                                            true,
                                                            AnimalType.FELINES,
                                                        ),
                                                })}
                                        />
                                    ))}

                                {activeTab === Tabs.FelinesOnFarming &&
                                    itemsOnPage.map((animal: IAnimalDetailsLocked) => (
                                        <Animal
                                            animal={AnimalType.FELINES}
                                            key={animal.assetId}
                                            disabled={!(auth && auth.address && address === auth.address)}
                                            params={animal}
                                            onClick={
                                                isCurrentUserPortfolio
                                                    ? () =>
                                                          this.claimRewardFunction(
                                                              animal,
                                                              false,
                                                              true,
                                                              AnimalType.FELINES,
                                                          )
                                                    : undefined
                                            }
                                        />
                                    ))}
                            </CardsContainer>

                            {this.state.loaded && (
                                <MobileScrollerContainer>
                                    <CollapsablePagination
                                        className="portfolio-pagination"
                                        currentPage={currentPage[activeTab]}
                                        pagesNumber={pagesNumber[activeTab]}
                                        clickOnPrevPage={this.clickOnPrevPage}
                                        clickOnPage={this.clickOnPage}
                                        clickOnNextPage={this.clickOnNextPage}
                                    />
                                </MobileScrollerContainer>
                            )}
                        </ContentWrapper>
                    </>
                )}
            </div>
        );
    }
}

const mapStateToProps = (state) => ({
    settings: state.settings,
    auth: state.auth,
});

// @ts-expect-error auto-switched from ts-ignore
const mapDispatchToProps = (dispatch) => ({ actions: bindActionCreators(actions, dispatch) });

const WrappedPortfolio = withTranslation('translations')(
    connect(mapStateToProps, mapDispatchToProps)(Portfolio) as ComponentType,
);

// eslint-disable-next-line @typescript-eslint/explicit-module-boundary-types
const PortfolioWrapper = (props) => {
    const { userAddress } = useAuth();
    const { data: extraFee } = useOracleStaticValue('extraFee');
    const { data: duplicatorFee } = useOracleStaticValue('duplicatorFee');
    const { data: potionFee } = useOracleStaticValue('potionFee');
    const { address = userAddress } = useParams<{ address?: addressId }>();
    if (!isAddress(address)) {
        return <Redirect to={ROUTES.WELCOME} />;
    }
    return (
        <WrappedPortfolio
            {...props}
            address={address}
            extraFee={extraFee}
            duplicatorFee={duplicatorFee}
            potionFee={potionFee}
        />
    );
};

export default PortfolioWrapper;
