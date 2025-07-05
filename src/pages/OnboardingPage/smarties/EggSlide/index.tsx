import { Trans } from 'react-i18next';

import imgEgg from '$/assets/svg/egg.svg';
import imgVegg from '$/assets/svg/vegg.svg';
import Text from '$/components/common/Text';
import { useEGGTokenDetailsBalance } from '$/hooks/balances';

import TextBlock from '../../components/TextBlock';
import TwoPartsTemplate from '../../components/TwoPartsTemplate';
import st from './EggSlide.module.scss';
import { useState } from 'react';

const EggSlide = (): JSX.Element => {
    const { data: dollar } = useEGGTokenDetailsBalance();
    const [changeAssetExplanation, setChangeAssetExplanation] = useState<'EGG' | 'VEGG'>('EGG');
    const transTitle = changeAssetExplanation.toLowerCase();
    return (
        <TwoPartsTemplate
            rightClassName={st.right}
            left={
                <TextBlock
                    className={st.textBlock}
                    title={<Trans ns="OnboardingPage" i18nKey={`slides.${transTitle}.title`} />}
                >
                    <Text block as="span">
                        <Trans ns="OnboardingPage" i18nKey={`slides.${transTitle}.text_1`} />
                    </Text>
                    <br />
                    {changeAssetExplanation === 'EGG' && (
                        <Text block as="span">
                            <Trans ns="OnboardingPage" i18nKey={`slides.${transTitle}.text_2`} />
                            &nbsp;
                            <Text color="yellow">${dollar.price.toFixed(2) ?? 0}</Text>
                        </Text>
                    )}
                </TextBlock>
            }
            right={
                <>
                    <div className={st.tooltipWrapper}>
                        <button
                            className={st.tooltip}
                            onClick={() => setChangeAssetExplanation(changeAssetExplanation === 'EGG' ? 'VEGG' : 'EGG')}
                        >
                            <Trans i18nKey={'click_me'} ns="OnboardingPage" />
                        </button>
                    </div>
                    {changeAssetExplanation === 'EGG' ? (
                        <img className={st.img} src={imgEgg} alt="" onClick={() => setChangeAssetExplanation('VEGG')} />
                    ) : (
                        <img className={st.img} src={imgVegg} alt="" onClick={() => setChangeAssetExplanation('EGG')} />
                    )}
                </>
            }
        />
    );
};

export default EggSlide;
