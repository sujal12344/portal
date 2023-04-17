import cn from 'classnames';

import Text from '$/components/common/Text';

import commonSt from '../../LandingQrHunt.module.scss';
import st from './Header.module.scss';

const Header = (): JSX.Element => (
    <Text as="p" className={cn(commonSt.section, st.header)}>
        Waves Ducks Hunt Raffle
    </Text>
);

export default Header;
