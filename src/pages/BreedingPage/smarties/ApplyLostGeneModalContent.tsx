import React from 'react';
import { Trans } from 'react-i18next';

import Text from '$/components/common/Text';
import Title from '$/components/common/Title';
import Button from '$/components/common/Button';

import classes from './Modal.module.css';

interface Props {
    onSuccess: () => void;
}

const ApplyBreedingVaccineModalContent = ({ onSuccess }: Props): JSX.Element => (
    <div className={classes.body}>
        <div className={classes.content}>
            <Title as="h3" size="h2" className={classes.title}>
                <Trans i18nKey="breeding.lost_gene.title" />
            </Title>
            <Text as="p">
                <Trans i18nKey="breeding.lost_gene.description" />
            </Text>
            <div className={classes.image}>
                <img src="/ducks/hatched.svg" alt="unknown duck" />
            </div>

            <Button fluid size="big" onClick={onSuccess}>
                <Trans i18nKey="breeding.lost_gene.apply" />
            </Button>
        </div>
    </div>
);

export default ApplyBreedingVaccineModalContent;
