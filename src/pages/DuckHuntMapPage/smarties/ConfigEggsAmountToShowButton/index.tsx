import Range from '$/components/common/Range';
import { RoundButton } from '$/components/duck-hunt/controls';
import { useState, useEffect } from 'react';
import st from './ConfigEggsAmountToShowButton.module.scss';
import { useRecoilState, useRecoilValue, useSetRecoilState } from 'recoil';
import { goldenEggsToShownAtom, purpleEggsToShownAtom, currentBottomDialogAtom } from '../../state';
import { isEggsModalOpenAtom, isAnyModalOpenAtom } from '../../state/modals';
import { useTranslation } from 'react-i18next';
import egg from '$/assets/svg/inline-egg.svg';

const ConfigEggsAmountToShowButton = (): JSX.Element => {
    const { t } = useTranslation('DuckHunt');
    const [showSlider, setShowSlider] = useState(false);
    const [gEggsValue, setGEggsValue] = useRecoilState(goldenEggsToShownAtom);
    const [pEggsValue, setPEggsValue] = useRecoilState(purpleEggsToShownAtom);
    const [isEggsModalOpen, setIsEggsModalOpen] = useRecoilState(isEggsModalOpenAtom);
    const setCurrentBottomDialog = useSetRecoilState(currentBottomDialogAtom);
    const isAnyModalOpen = useRecoilValue(isAnyModalOpenAtom);

    useEffect(() => {
        if (isAnyModalOpen && !isEggsModalOpen) {
            setShowSlider(false);
        }
    }, [isAnyModalOpen, isEggsModalOpen]);

    useEffect(() => {
        setIsEggsModalOpen(showSlider);

        if (showSlider) {
            setCurrentBottomDialog(null);
        }

        return () => {
            setIsEggsModalOpen(false);
        };
    }, [showSlider, setIsEggsModalOpen, setCurrentBottomDialog]);

    const toggle = (e: React.MouseEvent) => {
        e.stopPropagation();
        setShowSlider((prev) => !prev);
    };

    useEffect(() => {
        const handleClickOutside = (e: MouseEvent) => {
            if (showSlider && !(e.target as HTMLElement).closest(`.${st.modal}`)) {
                setShowSlider(false);
            }
        };

        document.addEventListener('mousedown', handleClickOutside);
        return () => {
            document.removeEventListener('mousedown', handleClickOutside);
        };
    }, [showSlider]);

    return (
        <div className={st.mainContainer}>
            {showSlider && (
                <div className={st.modal}>
                    <p>{t('footer.visible_eggs.modal_title')}</p>
                    <div>
                        <Range
                            min={1}
                            max={100}
                            step={1}
                            value={gEggsValue}
                            onChange={({ target }) => setGEggsValue(Number(target.value))}
                        />
                        <span>
                            {t('footer.visible_eggs.golden_eggs_range')}: {gEggsValue}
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
                            {t('footer.visible_eggs.purple_eggs_range')}: {pEggsValue}
                        </span>
                    </div>
                </div>
            )}
            <RoundButton
                title={t('footer.visible_eggs.button_text')}
                icon={<img src={egg} alt="Egg" />}
                onClick={toggle}
            />
        </div>
    );
};

export default ConfigEggsAmountToShowButton;
