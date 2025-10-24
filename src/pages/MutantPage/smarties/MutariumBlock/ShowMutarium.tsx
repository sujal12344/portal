const A = '/svg/mutarium/A.svg';
const B = '/svg/mutarium/B.svg';
const C = '/svg/mutarium/C.svg';
const D = '/svg/mutarium/D.svg';
const G = '/svg/mutarium/G.svg';

const ShowMutarium = ({ mutariumColorLetter }: { mutariumColorLetter: string }): JSX.Element => {
    if (mutariumColorLetter === 'A') {
        return <img src={A} alt="Mutarium A" />;
    }
    if (mutariumColorLetter === 'B') {
        return <img src={B} alt="Mutarium B" />;
    }
    if (mutariumColorLetter === 'C') {
        return <img src={C} alt="Mutarium C" />;
    }
    if (mutariumColorLetter === 'D') {
        return <img src={D} alt="Mutarium D" />;
    }
    return <img src={G} alt="Mutarium G" />;
};

export default ShowMutarium;
