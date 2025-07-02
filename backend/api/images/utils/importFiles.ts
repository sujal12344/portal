import fs from 'fs';
import path from 'path';

const engLanguageFile = JSON.parse(
    fs.readFileSync(path.resolve(__dirname, '../build/locales/en/translations.json'), {
        encoding: 'utf8',
    }),
);
const engLanguageCustomFile = (fileName: string) =>
    JSON.parse(
        fs.readFileSync(path.resolve(__dirname, `../build/locales/en/${fileName}.json`), {
            encoding: 'utf8',
        }),
    );

const filesContent = {
    duckWithAchievements: fs.readFileSync(path.resolve(__dirname, './preview-templates/duck_with_achievements.html'), {
        encoding: 'utf8',
    }),
    turtleWithAchievements: fs.readFileSync(
        path.resolve(__dirname, './preview-templates/turtle_with_achievements.html'),
        {
            encoding: 'utf8',
        },
    ),
    mutantPreviewFile: fs.readFileSync(path.resolve(__dirname, './preview-templates/mutant.html'), {
        encoding: 'utf8',
    }),
    animalPreviewFile: fs.readFileSync(path.resolve(__dirname, './preview-templates/animal.html'), {
        encoding: 'utf8',
    }),
    itemArtefact: fs.readFileSync(path.resolve(__dirname, './preview-templates/artefact_item.html'), {
        encoding: 'utf8',
    }),
    farmDucks: fs.readFileSync(path.resolve(__dirname, './preview-templates/farm_ducks.html'), {
        encoding: 'utf8',
    }),
    huntReward: fs.readFileSync(path.resolve(__dirname, './preview-templates/hunt-reward.html'), {
        encoding: 'utf8',
    }),
};

export { engLanguageFile, engLanguageCustomFile, filesContent };
