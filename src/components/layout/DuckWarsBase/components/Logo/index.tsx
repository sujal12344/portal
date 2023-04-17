import React, { FC } from 'react';
import { Link } from 'react-router-dom';
import cn from 'classnames';

import { ROUTES } from '$/constants';
import logo from '$/assets/img/duckWarsLogo.svg';

import st from './Logo.module.scss';

interface IProps {
    className?: string;
}

const Logo: FC<IProps> = ({ className }) => (
    <Link to={ROUTES.HOME} className={cn(st.logoContainer, className)}>
        <img className={st.logoText} src={logo} alt="Waves Ducks" />
    </Link>
);

export default Logo;
