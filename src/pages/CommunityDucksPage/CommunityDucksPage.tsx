import React from 'react';
import { withTranslation } from 'react-i18next';
import { connect } from 'react-redux';
import { bindActionCreators } from 'redux';
import { CardColumns } from 'reactstrap';
// eslint-disable-next-line import/order
import { Redirect } from 'react-router-dom';

import '../CollectiveFarmsPage/CollectiveFarmsPage.scss';

import cn from 'classnames';

import * as actions from '$/store/actions/actions';
import { authService } from '$/services/authentication';
import ducksService from '$/services/api/ducks';
import transactionService from '$/services/api/transaction';
import { showErrorMessage, showSuccessMessage } from '$/services/utils';
import ContentWrapper from '$/components/layout/ContentWrapper';

import type { ICollectiveFarmsPageProps } from '../CollectiveFarmsPage/types';
import CommunityDuckCard from './components/CommunityDuckCard';
import st from './CommunityDucksPage.module.css';

class CommunityDucksPage extends React.Component<ICollectiveFarmsPageProps, any> {
    state: any = {
        ducks: [
            {
                name: 'JAZZ',
                slug: 'jazz',
                title: `Waves Ducks is my first home since I entered crypto. A lot of community members helped me to improve myself in many ways so I can say I became a better person.
                I will do my best for Waves Ducks, and I promise that I will be a good role model for others!"`,
                picture: 'Jazz.png',
                collected: 0,
                sum: 0,
            },
            {
                name: 'Pedro Misterpks',
                slug: 'misterpks',
                title: "I'm just a humble servant of my LATAM fellas. I help them to learn more about blockchain, Waves technology and, of course, have fun with Waves Ducks. I'm creating a distinguished Spanish community where we can share knowledge and build together a greater future!",
                picture: 'Pedro.png',
                collected: 0,
                sum: 0,
            },
            {
                name: 'Joseph',
                slug: 'joseph',
                title: 'My key role in Waves Ducks is to make project better, attract new players, share my ideas and analytics, give productive feedback and some inspiration.',
                picture: 'Stalin.png',
                disqualificationReason: 'Banned',
                collected: 0,
                sum: 0,
            },
            {
                name: 'Scolot (Askolddir)',
                slug: 'askolddir',
                title: "I'm just an optimist who loves Waves Ducks",
                picture: 'Scolot.png',
                disqualificationReason: 'Withdrawn',
                collected: 0,
                sum: 0,
            },
            {
                name: 'Secret Investor',
                slug: 'j4jc777',
                title: "I would be absolutely honored to be a part of this community! Waves Ducks project is very special and personal to me because my sister needed a very important surgery in 2021. I sold some EGG tokens to pay for it. So, I feel like it's time for me to pay back and invest into the project in a more significant way.",
                picture: 'Secret_Investor.png',
                collected: 0,
                sum: 0,
            },
            {
                name: 'Inal',
                slug: 'inal',
                title: "Oh well, I have a unique role in Waves Ducks community as the first ever duck on retirement! That's why my key role here is to complain and say that things were much better before. I support the idea of giving way to the young! Make your vote for younger duckies, support the future, not the past!",
                picture: 'Inal.png',
                collected: 0,
            },
            {
                name: 'Alex Cuuper',
                slug: 'alexcuuper',
                title: "The Waves Ducks community is my second home, where I found myself! I'm happy to share my warmth with other players and to be a part of welcoming ducky flock! My role is just to be there, no matter what 😎💪",
                picture: 'Alex.png',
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
                authService.voteForCommunityDuck2023,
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
        } = await ducksService.getCommunityDuckVotes2023();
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
                <div className={cn('collective-farms mt-5', st.content)}>
                    <div className="content-heading row">
                        <div className={cn('col-12 col-sm-12', st.title)}>
                            The Duck of the Year
                            <small>
                                Decide who who will become the jackpot in our game as a brand new Community duck. It is
                                allowed to vote for several candidates without any limits. Minimum vote price is 0.1
                                EGG. Those who voted with the most EGGs will receive valuable prizes.
                            </small>
                        </div>
                    </div>
                    {!this.state.loaded && (
                        <CardColumns
                            className={cn('three-cards xl-four-cards', st.cards)}
                            style={{ minHeight: '500px' }}
                        >
                            <div className="card mb-4 skeleton-block" />
                            <div className="card mb-4 skeleton-block" />
                            <div className="card mb-4 skeleton-block" />
                            <div className="card mb-4 skeleton-block" />
                        </CardColumns>
                    )}
                    {this.state.loaded && (
                        <CardColumns className={cn('three-cards xl-four-cards', st.cards)}>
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
