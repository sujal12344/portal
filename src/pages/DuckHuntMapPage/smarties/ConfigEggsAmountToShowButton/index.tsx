import Range from '$/components/common/Range';
import { RoundButton } from '$/components/duck-hunt/controls';
import { useState } from 'react';
import st from './ConfigEggsAmountToShowButton.module.scss';
import { useRecoilState } from 'recoil';
import { goldenEggsToShownAtom, purpleEggsToShownAtom } from '../../state';
import { useTranslation } from 'react-i18next';
import egg from '$/assets/svg/inline-egg.svg';

const ConfigEggsAmountToShowButton = (): JSX.Element => {
    const { t } = useTranslation();
    const [showSlider, setShowSlider] = useState(false);
    const [gEggsValue, setGEggsValue] = useRecoilState(goldenEggsToShownAtom);
    const [pEggsValue, setPEggsValue] = useRecoilState(purpleEggsToShownAtom);

    const toggle = () => {
        setShowSlider(!showSlider);
    };

    return (
        <div className={st.mainContainer}>
            {showSlider && (
                <div className={st.modal}>
                    <p>{t('duck_hunt.footer.visible_eggs.modal_title')}</p>
                    <div>
                        <Range
                            min={1}
                            max={100}
                            step={1}
                            value={gEggsValue}
                            onChange={({ target }) => setGEggsValue(Number(target.value))}
                        />
                        <span>
                            {t('duck_hunt.footer.visible_eggs.golden_eggs_range')}: {gEggsValue}
                        </span>
                    </div>
                    <div>
                        <Range
                            min={1}
                            max={100}
                            step={1}
                            value={pEggsValue}
                            onChange={({ target }) => setPEggsValue(Number(target.value))}
                        />
                        <span>
                            {t('duck_hunt.footer.visible_eggs.purple_eggs_range')}: {pEggsValue}
                        </span>
                    </div>
                </div>
            )}
            <RoundButton
                title={t('duck_hunt.footer.visible_eggs.button_text')}
                icon={<img src={egg} alt="Egg" />}
                onClick={toggle}
            />
        </div>
    );
};

export default ConfigEggsAmountToShowButton;
