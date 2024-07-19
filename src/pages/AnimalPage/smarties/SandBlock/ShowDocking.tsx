import imgPerch from '$/assets/svg/perch.svg';
import BlueDocking from '$/assets/svg/canine-docking/A.svg';
import RedDocking from '$/assets/svg/canine-docking/B.svg';
import GreenDocking from '$/assets/svg/canine-docking/D.svg';
import PurpleDocking from '$/assets/svg/canine-docking/C.svg';

const ShowDocking = (sandColorLetter: string): JSX.Element => {
    if (sandColorLetter === 'A') {
        return <img src={RedDocking} alt="Red Docking" />;
    }
    if (sandColorLetter === 'B') {
        return <img src={PurpleDocking} alt="Purple Docking" />;
    }
    if (sandColorLetter === 'C') {
        return <img src={GreenDocking} alt="Green Docking" />;
    }
    if (sandColorLetter === 'D') {
        return <img src={BlueDocking} alt="Blue Docking" />;
    }
    return <img src={imgPerch} alt="" />;
};

export default ShowDocking;
