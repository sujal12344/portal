import { Trans } from 'react-i18next';

import DucksList from '../../components/DucksList';
import TextBlock from '../../components/TextBlock';
import TwoPartsTemplate from '../../components/TwoPartsTemplate';
import DuckListItem from '../../components/DuckListItem';
import st from './CoreTeam2Slide.module.scss';

const CoreTeam2Slide = (): JSX.Element => (
    <TwoPartsTemplate
        rightClassName={st.right}
        leftClassName={st.left}
        left={
            <TextBlock className={st.textBlock} title={<Trans i18nKey="onboarding.slides.core_team_2.title" />}>
                <Trans i18nKey="onboarding.slides.core_team_2.text" />
            </TextBlock>
        }
        right={
            <DucksList className={st.list}>
                <DuckListItem caption="AAAAAAAA" />
                <DuckListItem caption="BBBBBBBB" />
                <DuckListItem caption="CCCCCCCC" />
                <DuckListItem caption="DDDDDDDD" />
                <DuckListItem caption="EEEEEEEE" />
                <DuckListItem caption="FFFFFFFF" />
                <DuckListItem caption="GGGGGGGG" />
                <DuckListItem caption="HHHHHHHH" />
                <DuckListItem caption="IIIIIIII" />
                <DuckListItem caption="KKKKKKKK" />
                <DuckListItem caption="LLLLLLLL" />
                <DuckListItem caption="MMMMMMMM" />
                <DuckListItem caption="NNNNNNNN" />
                <DuckListItem caption="OOOOOOOO" />
                <DuckListItem caption="PPPPPPPP" />
            </DucksList>
        }
    />
);

export default CoreTeam2Slide;
