import { combineReducers } from 'redux';

import authReducer from './auth.reducer';
import settingsReducer from './settings.reducer';
import warsReduces from './wars.reducer';

export default combineReducers({
    settings: settingsReducer,
    auth: authReducer,
    wars: warsReduces,
});
