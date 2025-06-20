import { VFC } from 'react';

import brilliantImg from '$/assets/img/brilliant.png';
import DuckV2, { IProps as DuckProps } from '$/components/Cards/DuckV2';
import Text from '$/components/common/Text';

import st from './HuntDuck.module.scss';

export type Props = DuckProps & {
    perDay?: number;
    capacity?: string;
    price?: {
        amount: number;
        cryptoType: string;
        inDollars: string;
    };
};

const HuntDuck: VFC<Props> = ({ perDay, capacity, price, buttonText, ...rest }) => (
    <DuckV2
        className={st.duck}
        imageClassName={st.img}
        buttonText={
            price ? (
                <div>
                    <Text as="p" size="medium">
                        {price.amount} {price.cryptoType}
                    </Text>
                    <Text as="p" size="small">
                        ~{price.inDollars}
                    </Text>
                </div>
            ) : (
                buttonText
            )
        }
        secondSectionClassName={st.dataContainer}
        secondSection={
            <div className={st.data}>
                {perDay != null && (
                    <div className={st.dataElement}>
                        <div className={st.dataTitle}>
                            <img className={st.brilliant} src={brilliantImg} alt="" />
                            <Text transparent size="small">
                                Per day
                            </Text>
                        </div>

                        <Text as="p" size="medium">
                            {perDay}
                        </Text>
                    </div>
                )}

                {capacity != null && (
                    <div className={st.dataElement}>
                        <div className={st.dataTitle}>
                            <img className={st.brilliant} src={brilliantImg} alt="" />
                            <Text transparent size="small">
                                Total
                            </Text>
                        </div>

                        <Text as="p" size="medium">
                            {capacity}
                        </Text>
                    </div>
                )}
            </div>
        }
        {...rest}
    />
);

export default HuntDuck;
