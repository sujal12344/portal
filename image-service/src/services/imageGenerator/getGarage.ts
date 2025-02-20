import { AnimalPaths } from '../../types/animals';
import GarageImageGenerator from '../StakeItemImageGenerator';

const getGarage = (color: string): string => {
    const garageProperties = new GarageImageGenerator({
        stakingItemColor: color,
        animalPath: AnimalPaths.EAGLE,
    }).getProperties();

    return `<?xml version="1.0" encoding="utf-8"?>
  <svg version="1.1" xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" x="0px" y="0px"
  \t viewBox="0 0 510.24 595.28" style="enable-background:new 0 0 510.24 595.28;" xml:space="preserve">
  
  <style type="text/css">
  ${garageProperties.styles}
  </style>
  
  ${garageProperties.image}
  </svg>`;
};

export default getGarage;
