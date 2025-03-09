import A from '$/assets/svg/mutarium/A.svg';
import B from '$/assets/svg/mutarium/B.svg';
import C from '$/assets/svg/mutarium/C.svg';
import D from '$/assets/svg/mutarium/D.svg';
import G from '$/assets/svg/mutarium/G.svg';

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
