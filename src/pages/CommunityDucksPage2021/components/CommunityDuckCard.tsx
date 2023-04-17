import { FC } from 'react';
import { Button } from 'reactstrap';

interface ICommunityDuck {
    name: string;
    slug: string;
    title: string;
    picture: string;
    collected: number;
    sum: number;
}

interface IProps {
    duck: ICommunityDuck;
    voteFor: (slug: string) => void;
}

const CommunityDuckCard: FC<IProps> = (props) => (
    <div className="card-cover">
        <div className="card mb-4 collective-farms__card mt-4">
            <div className="collective-farms__card--image-wrapper">
                <img
                    className="card-img-top img-fluid collective-farms__card--image"
                    src={`/img/community-ducks/${props.duck.picture}`}
                    alt="Community duck"
                />
            </div>
            <div className="card-body card-body duck-card-body">
                <h3 className="card-title text-white link-unstyled">{props.duck.name}</h3>
                <p className="card-text">{props.duck.title}</p>
                <div className="text-center">
                    <div className="text-bold text-muted">{props.duck.collected}%</div>
                    <div className="text-bold text-muted">{props.duck.sum / 1e8} EGG</div>
                </div>
                <div className="d-flex align-items-center">
                    <div className="w-100" data-toggle="tooltip" data-title="Health" data-original-title="" title="">
                        <div className="progress progress-xs m-0">
                            <div className="progress-bar bg-success" style={{ width: `${props.duck.collected}%` }} />
                        </div>
                    </div>
                </div>
                <div className="card-footer mt-4">
                    <div className="card-actions__button-container">
                        <Button className="card__button" onClick={() => props.voteFor(props.duck.slug)}>
                            Vote
                        </Button>
                    </div>
                </div>
            </div>
        </div>
    </div>
);

export default CommunityDuckCard;
