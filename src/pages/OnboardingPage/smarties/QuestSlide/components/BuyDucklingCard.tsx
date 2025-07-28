import { Card } from '$/components/Cards/Card';
import CardTags from '$/components/Cards/CardTags';
import Title from '$/components/common/Title';
import duckling from '$/assets/svg/duckling.svg';
import st from '../QuestSlide.module.scss';
import Tag from '$/components/common/Tag';
import useEffectiveCallback from '$/hooks/useEffectiveCallback';
import transactionService from '$/services/api/transaction';
import { authService } from '$/services/authentication';
import { showErrorMessage, showSuccessMessage } from '$/services/utils';
import { useTranslation } from 'react-i18next';
import { Dispatch, SetStateAction } from 'react';

type Props = {
    authType: string;
    setLastProof: Dispatch<SetStateAction<string>>;
    questData?: boolean;
    disabled?: boolean;
};

const BuyDucklingCard = ({ authType, setLastProof, questData, disabled }: Props): JSX.Element => {
    const { t } = useTranslation(['OnboardingPage', 'translations', 'HatchPage'], { nsMode: 'fallback' });

    const onboardingBuyDuckling = useEffectiveCallback(async () => {
        try {
            const { waitForTransaction } = await transactionService.invokeAuthService(
                authService.questThreeBuyDucklingSpecial,
                authType,
            );
            await waitForTransaction();
            setLastProof('duckling-bought');
            showSuccessMessage(t, 'hatch_duck.hatch_success');
        } catch (e) {
            transactionService.handleException(e, ({ message }) => showErrorMessage(t, message, e));
        }
    });

    return (
        <Card
            className={`${st.buyDucklingCard} duckling-card-event`}
            cover={
                <>
                    <img src={duckling} alt={'baby-duckling'} />
                    <CardTags>{<Tag title="Genesis" theme="yellow" size="small" />}</CardTags>
                </>
            }
            onClick={onboardingBuyDuckling}
            isAuth={!!authType}
            footer={{
                text: t('slides.quests.third_quest.buy_duckling'),
                disabled: !!questData || disabled,
            }}
        >
            <Title as="h3" size="h2">
                {t('animals.duckling')}
            </Title>
        </Card>
    );
};

export default BuyDucklingCard;
