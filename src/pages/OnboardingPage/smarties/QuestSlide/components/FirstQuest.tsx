import { useEffect, useState } from 'react';
import st from '../QuestSlide.module.scss';
import Button from '$/components/common/Button';
import { API_URL } from '$/constants';
import { UserHasAnimal } from '$/pages/PortfolioPage/utils/types';
import collectiveFarmService from '$/services/api/collective-farm';
import helperService from '$/services/api/helper';
import { AnimalType } from '$shared/types/animals';
import { useTranslation } from 'react-i18next';
import TwoPartsTemplate from '$/pages/OnboardingPage/components/TwoPartsTemplate';
import TextBlock from '$/pages/OnboardingPage/components/TextBlock';
import AnimalScheme from '$/pages/OnboardingPage/components/AnimalScheme';
import DuckTag from '$/pages/OnboardingPage/components/DuckTag';
import icoVEGG from '$/assets/svg/vegg.svg';
import { getReferrerAddressAndStore, setReferrerAddress } from '$/browser/localStorage';
import useAuth from '$/hooks/useAuth';
import Spinner from '$/components/common/Spinner';
import useUserPageNfts from '$/pages/PortfolioPage/hooks/useUserPageNfts';
import { Animal } from '$/components/Cards';
import { ANIMAL_TYPE_BY_PREFIX } from '$shared/constants';
import OnboardingFirstQuestFooter from './OnboardingFirstQuestFooter';
import LoginWarning from './LoginWarning';
import cn from 'classnames';
import useCheckUserQuestProgress from '../hooks/useCheckUserQuestProgress';
import useCoupons from '$/hooks/balances/useCoupons';
import { int } from '$shared/utils';
import { onboardingSliderIsLocked } from '$/pages/OnboardingPage/state';
import { useSetRecoilState } from 'recoil';
import Slides from '$/pages/OnboardingPage/constants';

const FirstQuest = (): JSX.Element => {
    const setSlideIsLocked = useSetRecoilState(onboardingSliderIsLocked);
    const { publicKey, authType, userAddress } = useAuth();
    const [lastProof, setLastProof] = useState('');
    const { data: vEggsBalance = int(0) } = useCoupons(lastProof);
    const [searchedAddress, setSearchedAddress] = useState<string>('');
    const [cfAddress, setCfAddress] = useState<string>('');
    const availableClassesToPet = [AnimalType.DUCKS, AnimalType.TURTLES, AnimalType.CANINES, AnimalType.FELINES];
    const { data: questDataRes, isFetched } = useCheckUserQuestProgress(userAddress, lastProof, 1);
    const questData = (questDataRes?.map((quest) => quest.key.split('_')[1]) as AnimalType[]) || [];
    const userFinishedQuest = availableClassesToPet.every((animal) => questData?.includes(animal));
    const { t } = useTranslation(['OnboardingPage', 'translations'], { nsMode: 'fallback' });
    const [userReferrer, setUserReferrer] = useState<string | undefined>();
    const [invalidWallet, setInvalidWallet] = useState(false);
    const [lookingCF, setLookingCF] = useState(false);
    const { data } = useUserPageNfts(availableClassesToPet, userReferrer || cfAddress, {}, { size: 30 });

    const addressHasAllClasses = async (address: string) => {
        const {
            data: { data },
        }: { data: { data: UserHasAnimal } } = await helperService.http.get(
            `${API_URL}/v2/addresses/${address}/has-animals`,
        );
        const { ducks, turtles, canines, felines } = data;
        const hasAllClasses = [ducks, turtles, canines, felines].every((animal) => animal);
        return hasAllClasses;
    };

    const searchAddress = async () => {
        const hasAllClasses = await addressHasAllClasses(searchedAddress);
        if (hasAllClasses) {
            setReferrerAddress(searchedAddress);
            setUserReferrer(searchedAddress);
        } else {
            setInvalidWallet(true);
        }
    };

    const searchForCFs = async () => {
        const allFarms = await collectiveFarmService.getCollectiveFarms();
        const searchFarm = async (remainingFarms: typeof allFarms): Promise<void> => {
            setLookingCF(true);

            const index = Math.floor(Math.random() * remainingFarms.length);
            const [farm] = remainingFarms.splice(index, 1);
            const cfAddress = farm?.contract;
            if (!cfAddress) {
                return searchFarm(remainingFarms);
            }

            const hasAllClasses = await addressHasAllClasses(cfAddress);

            if (hasAllClasses) {
                setCfAddress(cfAddress);
                setLookingCF(false);
            } else {
                return searchFarm(remainingFarms);
            }
        };

        await searchFarm([...allFarms]);
    };

    useEffect(() => {
        const checkReferrer = async () => {
            const isReferrerStored = localStorage.getItem('referrerStored');
            const referrer = localStorage.getItem('referrer');
            let hasAllClasses = false;
            if (referrer) {
                hasAllClasses = await addressHasAllClasses(referrer);

                if (hasAllClasses || isReferrerStored) {
                    setUserReferrer(referrer);
                }
            }

            if (!userFinishedQuest && isFetched && !isReferrerStored && hasAllClasses) {
                const referrerAddress = getReferrerAddressAndStore(authType, publicKey);
                if (referrerAddress) {
                    localStorage.setItem('referrerStored', 'true');
                }
            }
        };
        checkReferrer();
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [, isFetched, userReferrer]);

    const breedingAnimals = ((data as any) || [])?.filter((item) => {
        const [_, generation] = item.genotype.split('-');
        return !['G', 'J'].includes(generation);
    });
    const seenTypes = new Set();
    const result: any[] = [];
    for (const item of breedingAnimals) {
        if (!seenTypes.has(item.type)) {
            seenTypes.add(item.type);
            result.push(item);
            if (result.length === 4) break;
        }
    }

    useEffect(() => {
        setSlideIsLocked((prev) => {
            const updatedSlides = new Set(prev);
            if (!userFinishedQuest) {
                updatedSlides.add(Slides.QUEST_1);
            } else {
                updatedSlides.delete(Slides.QUEST_1);
            }
            return Array.from(updatedSlides);
        });

        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [questDataRes]);

    const showSearchComponents = !userFinishedQuest && !userReferrer && !cfAddress && userAddress;
    const isInvalidInput = searchedAddress === userAddress;

    return (
        <TwoPartsTemplate
            rightClassName={st.right}
            left={
                <TextBlock title={`${t('slides.quests.first_quest.title')} ${userFinishedQuest ? '✅' : ''}`}>
                    <div className={st.firstTaskContainer}>
                        <div className={st.containerTitle}>
                            <p>{t('slides.quests.first_quest.description')}</p>
                            <p className={st.yellow}>{t('slides.quests.first_quest.description_reward')}</p>

                            <p>{t('slides.quests.first_quest.missing.title')}</p>
                            <ul>
                                <li>
                                    {t('slides.quests.first_quest.missing.duck')}{' '}
                                    {questData.includes(AnimalType.DUCKS) && '✅'}
                                </li>
                                <li>
                                    {t('slides.quests.first_quest.missing.turtle')}{' '}
                                    {questData.includes(AnimalType.TURTLES) && '✅'}
                                </li>
                                <li>
                                    {t('slides.quests.first_quest.missing.canine')}{' '}
                                    {questData.includes(AnimalType.CANINES) && '✅'}
                                </li>
                                <li>
                                    {t('slides.quests.first_quest.missing.feline')}{' '}
                                    {questData.includes(AnimalType.FELINES) && '✅'}
                                </li>
                            </ul>
                        </div>
                        {showSearchComponents && (
                            <div className={st.inputContainer}>
                                <div className={st.labelContainer}>
                                    <label htmlFor="quest-input" className={st.description}>
                                        {t('slides.quests.first_quest.invited_input_text')}
                                    </label>
                                    <div className={st.inputInnerContainer}>
                                        <input
                                            type="text"
                                            id="quest-input"
                                            value={searchedAddress}
                                            onChange={({ target }) => setSearchedAddress(target.value)}
                                            onKeyDown={(e) => e.stopPropagation()}
                                            className={cn(st.inputFarm, { [st.inputError]: isInvalidInput })}
                                            placeholder={t(
                                                userFinishedQuest
                                                    ? 'slides.quests.first_quest.finished_task_placeholder'
                                                    : 'slides.quests.first_quest.placeholder',
                                            )}
                                            disabled={userFinishedQuest}
                                        />
                                        {isInvalidInput && (
                                            <span className={st.error}>
                                                {t('slides.quests.first_quest.invalid_input_text')}
                                            </span>
                                        )}
                                    </div>
                                </div>
                                {invalidWallet && (
                                    <span className={st.invalidText}>{t('slides.first_quest.invalid_text')}</span>
                                )}
                            </div>
                        )}
                    </div>

                    {showSearchComponents && (
                        <div className={st.buttonsContainer}>
                            <Button onClick={searchAddress} disabled={userFinishedQuest || lookingCF || isInvalidInput}>
                                {t('slides.quests.first_quest.buttons.search')}
                            </Button>
                            <Button onClick={searchForCFs} disabled={userFinishedQuest || lookingCF}>
                                {lookingCF && <Spinner className={st.spinner} />}
                                {lookingCF
                                    ? t('slides.quests.first_quest.buttons.searching_cf')
                                    : t('slides.quests.first_quest.buttons.not_invited')}
                            </Button>
                        </div>
                    )}

                    <LoginWarning />

                    {(userReferrer || cfAddress) && data && (
                        <div className={st.animalsContainer}>
                            {result.map((item) => (
                                <Animal
                                    key={item.assetId}
                                    params={item}
                                    animalType={ANIMAL_TYPE_BY_PREFIX[item.type]}
                                    withoutLink
                                    footerEl={
                                        <OnboardingFirstQuestFooter
                                            authType={authType}
                                            assetId={item.assetId}
                                            name={item.name}
                                            t={t}
                                            setNftId={setLastProof}
                                            disabled={questData.includes(ANIMAL_TYPE_BY_PREFIX[item.type])}
                                        />
                                    }
                                />
                            ))}
                        </div>
                    )}
                </TextBlock>
            }
            right={
                <AnimalScheme
                    animalType={AnimalType.CANINES}
                    genotype={'EDDDCCCD-LA'}
                    tags={
                        <>
                            <DuckTag title="Lord" className="bg-primary" />
                            <DuckTag title="Rarity: 100%" className="bg-rarity-full" />
                        </>
                    }
                    comment={
                        <>
                            <span>{t('slides.quests.you_have_text')}</span> <img src={icoVEGG} alt="vEGG" />{' '}
                            <span>{(vEggsBalance / 1e8).toFixed(2)} vEGG</span>
                        </>
                    }
                    commentClassName={st.comment}
                />
            }
        />
    );
};

export default FirstQuest;
