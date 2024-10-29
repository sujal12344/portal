import artefactService from '$/services/api/artefact';
import { BoosterType } from '$/types/hunt';

interface Props {
    type: BoosterType;
}

const BoosterIcon = ({ type }: Props): JSX.Element => (
    <img width={50} src={artefactService.getItemImage(type)} alt="booster" />
);

export default BoosterIcon;
