import cn from 'classnames';
import { FC } from 'react';
import { Link } from 'react-router-dom';

import logo from '$/assets/img/duckWarsLogo.svg';
import { ROUTES } from '$/constants';

import st from './Logo.module.scss';

interface IProps {
    className?: string;
}

const Logo: FC<IProps> = ({ className }) => (
    <Link to={ROUTES.HOME} className={cn(st.logoContainer, className)}>
        <img className={st.logoText} src={logo} alt="Arkimals" />
    </Link>
);

export default Logo;
