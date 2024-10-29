import useOracleStaticValue from '../oracle/useOracleStaticValue';

const useCanineIncubationPrice = (): integer | undefined => {
    const { data: canineIncubationFee } = useOracleStaticValue('canineIncubationFee');

    return canineIncubationFee;
};

export default useCanineIncubationPrice;
