import React, { ReactNode } from 'react';

import Text from '$/components/common/Text';

import classes from './BottomDialogRow.module.css';

interface Props {
    name: string;
    value: ReactNode;
}

const BottomDialogRow = ({ name, value }: Props): JSX.Element => (
    <Text as="p">
        <Text className={classes.name}>{name}</Text>
        <Text color="yellow">{value}</Text>
    </Text>
);

export default BottomDialogRow;
