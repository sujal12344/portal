import React from 'react';

import Text from '$/components/common/Text';

import classes from './RebirthOutcome.module.css';

interface Props {
    title: string;
    img: string;
    chance: string;
    newChance?: string;
}

const RebirthOutcome = (props: Props): JSX.Element => {
    const { title, img, chance, newChance } = props;

    return (
        <div className={classes.item}>
            <div className={classes.img}>
                <img src={img} alt={title} />
            </div>

            <span>{title}</span>

            {newChance != null ? (
                <>
                    <Text color="grayWhite" lineThrough className={classes.chance}>
                        {chance}
                    </Text>
                    <Text color="lightGreen" className={classes.chance}>
                        {newChance}
                    </Text>
                </>
            ) : (
                <Text color="lightGreen" className={classes.chance}>
                    {chance}
                </Text>
            )}
        </div>
    );
};

export default RebirthOutcome;
