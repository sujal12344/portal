import useFeatureFlag from '$/hooks/features/useFeatureFlag';

const getGateData = () => {
    const isXmasEnabled = useFeatureFlag('XMAS_ENABLED');
    const theme = isXmasEnabled ? '-xmas' : '';

    const gateImage = `/static/img/rebirth/gate${theme}.svg`;
    const gateStoppedImage = `/static/img/rebirth/gate_stopped${theme}.svg`;
    const gateBgColor = isXmasEnabled ? '#2376b5' : '#363B46';

    return { gateImage, gateStoppedImage, gateBgColor };
};
export default getGateData;
