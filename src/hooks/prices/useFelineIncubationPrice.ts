import useOracleStaticValue from '../oracle/useOracleStaticValue';

const useFelineIncubationPrice = (): integer | undefined => {
    const { data: felineIncubationFee } = useOracleStaticValue('felineIncubationFee');

    return felineIncubationFee;
};

export default useFelineIncubationPrice;
