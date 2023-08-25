import useOracleStaticValue from '../oracle/useOracleStaticValue';

const useTurtleIncubationPrice = (): integer | undefined => {
    const { data: turtleIncubationFee } = useOracleStaticValue('turtleIncubationFee');

    return turtleIncubationFee;
};

export default useTurtleIncubationPrice;
