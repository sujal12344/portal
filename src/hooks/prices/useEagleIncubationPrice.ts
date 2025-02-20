import useOracleStaticValue from '../oracle/useOracleStaticValue';

const useEagleIncubationPrice = (): integer | undefined => {
    const { data: eagleIncubationFee } = useOracleStaticValue('eagleIncubationFee');

    return eagleIncubationFee;
};

export default useEagleIncubationPrice;
