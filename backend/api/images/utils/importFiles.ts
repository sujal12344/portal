import fs from 'fs';
import path from 'path';

const engLanguageFile = JSON.parse(
    fs.readFileSync(path.resolve(__dirname, '../../build/locales/en/translations.json'), {
        encoding: 'utf8',
    }),
);

const filesContent = {
    duckWithAchievements: fs.readFileSync(path.resolve(__dirname, '../preview-templates/duck_with_achievements.html'), {
        encoding: 'utf8',
    }),
    turtleWithAchievements: fs.readFileSync(
        path.resolve(__dirname, '../preview-templates/turtle_with_achievements.html'),
        {
            encoding: 'utf8',
        },
    ),
    mutantPreviewFile: fs.readFileSync(path.resolve(__dirname, '../preview-templates/mutant.html'), {
        encoding: 'utf8',
    }),
    itemArtefact: fs.readFileSync(path.resolve(__dirname, '../preview-templates/artefact_item.html'), {
        encoding: 'utf8',
    }),
    farmZeroDuck: fs.readFileSync(path.resolve(__dirname, '../preview-templates/farm_0_ducks.html'), {
        encoding: 'utf8',
    }),
    farmOneDuck: fs.readFileSync(path.resolve(__dirname, '../preview-templates/farm_1_ducks.html'), {
        encoding: 'utf8',
    }),
    farmTwoDucks: fs.readFileSync(path.resolve(__dirname, '../preview-templates/farm_2_ducks.html'), {
        encoding: 'utf8',
    }),
    farmThreeDucks: fs.readFileSync(path.resolve(__dirname, '../preview-templates/farm_3_ducks.html'), {
        encoding: 'utf8',
    }),
    farmFourDucks: fs.readFileSync(path.resolve(__dirname, '../preview-templates/farm_4_ducks.html'), {
        encoding: 'utf8',
    }),
    farmSixDucks: fs.readFileSync(path.resolve(__dirname, '../preview-templates/farm_6_ducks.html'), {
        encoding: 'utf8',
    }),
    huntReward: fs.readFileSync(path.resolve(__dirname, '../preview-templates/hunt-reward.html'), {
        encoding: 'utf8',
    }),
};

export { engLanguageFile, filesContent };
