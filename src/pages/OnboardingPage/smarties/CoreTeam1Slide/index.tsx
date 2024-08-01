import { Trans } from 'react-i18next';

import DucksList from '../../components/DucksList';
import TextBlock from '../../components/TextBlock';
import TwoPartsTemplate from '../../components/TwoPartsTemplate';
import DuckListItem from '../../components/DuckListItem';
import st from './CoreTeam1Slide.module.scss';

const CoreTeam1Slide = (): JSX.Element => (
    <TwoPartsTemplate
        rightClassName={st.right}
        leftClassName={st.left}
        left={<TextBlock className={st.textBlock} title={<Trans i18nKey="onboarding.slides.core_team_1.title" />} />}
        right={
            <DucksList showHint className={st.list}>
                <DuckListItem genotype="AAAAAAAA" caption="Elon" />
                <DuckListItem genotype="BBBBBBBB" caption="Satoshi" />
                <DuckListItem genotype="CCCCCCCC" caption="Doge" />
                <DuckListItem genotype="DDDDDDDD" caption="Bogdanoff" />
                <DuckListItem genotype="EEEEEEEE" caption="Chad" />
                <DuckListItem genotype="FFFFFFFF" caption="Harold" />
                <DuckListItem genotype="GGGGGGGG" caption="Pepe" />
                <DuckListItem genotype="HHHHHHHH" caption="El Risitas" />
                <DuckListItem genotype="IIIIIIII" caption="Druck" />
                <DuckListItem genotype="KKKKKKKK" caption="Drama Queen" />
                <DuckListItem genotype="LLLLLLLL" caption="Ō Sensei" />
                <DuckListItem genotype="MMMMMMMM" caption="Cough Duck" />
                <DuckListItem genotype="NNNNNNNN" caption="Vibing Duck" />
                <DuckListItem genotype="OOOOOOOO" caption="Brokie Duck" />
                <DuckListItem genotype="PPPPPPPP" caption="Gym Duck" />
            </DucksList>
        }
    />
);

export default CoreTeam1Slide;
