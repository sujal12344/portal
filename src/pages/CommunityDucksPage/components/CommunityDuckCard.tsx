import cn from 'classnames';

import useEffectiveCallback from '$/hooks/useEffectiveCallback';
import Button from '$/components/common/Button';

import st from './CommunityDuckCard.module.css';

interface ICommunityDuck {
    name: string;
    slug: string;
    title: string;
    picture: string;
    disqualificationReason?: string;
    collected: number;
    sum: number;
}

interface IProps {
    duck: ICommunityDuck;
    voteFor: (slug: string) => void;
}

const CommunityDuckCard = (props: IProps): JSX.Element => {
    const {
        voteFor,
        duck: { name, sum, picture, collected, title, slug, disqualificationReason },
    } = props;
    const disqualified = !!disqualificationReason;
    const vote = useEffectiveCallback(() => (disqualified ? void 0 : voteFor(slug)));

    return (
        <div
            className={cn('card-cover', st.card, {
                [st.disqualified]: disqualified,
            })}
        >
            <div className={cn('card mb-4 collective-farms__card mt-4', st.flex)}>
                <img
                    className={cn('card-img-top img-fluid collective-farms__card--image', st.image)}
                    src={`/img/community-ducks-2023/${picture}`}
                    alt="Community duck"
                />
                <div className={cn('card-body', st.cardBody)}>
                    <div>
                        <h3 className={cn('card-title link-unstyled', st.title)}>{name}</h3>
                        <p className={cn('card-text', st.description)}>&quot;{title}&quot;</p>
                    </div>
                    <div>
                        <div className={st.info}>
                            <div className="text-bold">{sum / 1e8} EGG invested</div>
                            <div className="text-bold">{collected}%</div>
                        </div>
                        <div className="d-flex align-items-center">
                            <div
                                className="w-100"
                                data-toggle="tooltip"
                                data-title="Health"
                                data-original-title=""
                                title=""
                            >
                                <div className="progress progress-xs m-0">
                                    <div
                                        className={cn('progress-bar', disqualified ? 'bg-dark' : 'bg-success')}
                                        style={{ width: `${collected}%` }}
                                    />
                                </div>
                            </div>
                        </div>
                        {!disqualified && (
                            <Button className={cn('card__button', st.button)} onClick={vote}>
                                Vote
                            </Button>
                        )}
                    </div>
                </div>
                {disqualified && <span className={st.disqualificationReason}>{disqualificationReason}</span>}
            </div>
        </div>
    );
};

export default CommunityDuckCard;
