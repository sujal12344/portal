import React from 'react';
import { withTranslation } from 'react-i18next';
import { connect } from 'react-redux';
import { bindActionCreators } from 'redux';
import { CardColumns } from 'reactstrap';
import { Redirect } from 'react-router-dom';
import '../CollectiveFarmsPage/CollectiveFarmsPage.scss';

import * as actions from '$/store/actions/actions';
import { authService } from '$/services/authentication';
import ducksService from '$/services/api/ducks';
import transactionService from '$/services/api/transaction';
import { showErrorMessage, showSuccessMessage } from '$/services/utils';
import ContentWrapper from '$/components/layout/ContentWrapper';

import type { ICollectiveFarmsPageProps } from '../CollectiveFarmsPage/types';
import CommunityDuckCard from './components/CommunityDuckCard';

class CommunityDucksPage extends React.Component<ICollectiveFarmsPageProps, any> {
    state: any = {
        ducks: [
            {
                name: 'RikyCoin',
                slug: 'Rickycoin',
                title: 'CEO of Mundoсrypto Farm',
                picture: 'rikycoin.png',
                collected: 0,
                sum: 0,
            },
            {
                name: 'Vova',
                slug: 'Vova',
                title: 'CEO of Duck Street Farm',
                picture: 'vova.jpg',
                collected: 0,
                sum: 0,
            },
            {
                name: 'Marvin Favis',
                slug: 'MarvinFavis',
                title: 'CEO of Marvin Favis Farm',
                picture: 'marvin.png',
                collected: 0,
                sum: 0,
            },
            {
                name: 'Black Turtle',
                slug: 'BlackTurtle',
                title: 'CEO of Black Turtle Farm',
                picture: 'blackturtle.jpg',
                collected: 0,
                sum: 0,
            },
            {
                name: 'Travel Dubai',
                slug: 'TravelDubai',
                title: 'Official representative of Waves Ducks Persia Community',
                picture: 'travel dubai _ Mir Sadegh.png',
                collected: 0,
                sum: 0,
            },
            {
                name: 'Rob / Gizmo',
                slug: 'Rob/Gizmo',
                title: 'Founder of duxplorer.com and CEO of Duxplorer.com community farm',
                picture: 'rob.jpeg',
                collected: 0,
            },
            {
                name: 'Inal',
                slug: 'Inal',
                title: 'Wings of Waves Ducks',
                picture: 'inal.jpeg',
                collected: 0,
                sum: 0,
            },
            {
                name: 'Eric / Eattheart',
                slug: 'Eattheart/Eric',
                title: 'Ducks Space digital artist',
                picture: 'Eric 6.png',
                collected: 0,
                sum: 0,
            },
            {
                name: 'Anar',
                slug: 'Anar',
                title: 'CEO of $EGG Point Farm',
                picture: 'Anar.png',
                collected: 0,
                sum: 0,
            },
            {
                name: 'Dasha',
                slug: 'Dasha',
                title: 'The Queen',
                picture: 'dasha.jpg',
                collected: 0,
                sum: 0,
            },
        ],
        loaded: false,
        returnUrlPath: null,
    };

    async componentDidMount() {
        await this.updatePageData();
    }

    voteFor = async (slug: string) => {
        try {
            const { waitForTransaction } = await transactionService.invokeAuthService(
                authService.voteForCommunityDuck,
                this.props.auth.type,
                slug,
            );
            await waitForTransaction();
            this.updatePageData();
            showSuccessMessage(this.props.t, `You have successfully voted for ${slug}`);
        } catch (e) {
            transactionService.handleException(e, ({ message }) => showErrorMessage(this.props.t, message, e));
        }
    };

    updatePageData = async () => {
        const votes: {
            [key: string]: number;
        } = await ducksService.getCommunityDuckVotes();
        let { ducks } = this.state;

        const votesSum = Object.values(votes).reduce((acc: number, vote: number) => acc + vote, 0);

        ducks = ducks.map((duck) => {
            if (votes[duck.slug] && votesSum > 0) {
                // eslint-disable-next-line no-param-reassign
                duck.collected = ((votes[duck.slug] / votesSum) * 100).toFixed(2);
                // eslint-disable-next-line no-param-reassign
                duck.sum = votes[duck.slug];
            } else {
                // eslint-disable-next-line no-param-reassign
                duck.collected = 0;
                // eslint-disable-next-line no-param-reassign
                duck.sum = 0;
            }
            return duck;
        });

        this.setState({
            loaded: true,
            ducks: ducks.sort((a, b) => b.collected - a.collected),
        });
    };

    render() {
        // const confirmHatchingModalOptions = this.getConfirmHatchingModalOptions()
        return (
            <ContentWrapper>
                {this.state.returnUrlPath && <Redirect to={this.state.returnUrlPath} />}
                <div className="collective-farms mt-5">
                    <div className="content-heading row">
                        <div className="col-12 col-sm-12">
                            Duck Of The Year
                            <small>
                                Decide who who will become the jackpot in our game as a brand new Community duck. It is
                                allowed to vote for several candidates without any limits. Each vote costs 0.03 EGG. 50%
                                of all the EGGs spent on voting will be burned, 45% will be allocated between those who
                                choose the winner, and the rest 5% will be the winner`s prize.{' '}
                            </small>
                        </div>
                    </div>
                    {!this.state.loaded && (
                        <CardColumns className="three-cards xl-four-cards xl-four-cards" style={{ minHeight: '500px' }}>
                            <div className="card mb-4 skeleton-block" />
                            <div className="card mb-4 skeleton-block" />
                            <div className="card mb-4 skeleton-block" />
                            <div className="card mb-4 skeleton-block" />
                        </CardColumns>
                    )}
                    {this.state.loaded && (
                        <CardColumns className="three-cards xl-four-cards">
                            {this.state.ducks.map((duck) => (
                                <CommunityDuckCard key={duck} duck={duck} voteFor={this.voteFor} />
                            ))}
                        </CardColumns>
                    )}
                </div>
            </ContentWrapper>
        );
    }
}

const mapStateToProps = (state) => ({ settings: state.settings, auth: state.auth });
// @ts-expect-error auto-switched from ts-ignore
const mapDispatchToProps = (dispatch) => ({ actions: bindActionCreators(actions, dispatch) });

export default withTranslation('translations')(connect(mapStateToProps, mapDispatchToProps)(CommunityDucksPage));
