import { combineReducers } from 'redux';

import authReducer from './auth.reducer';
import settingsReducer from './settings.reducer';

export default combineReducers({
    settings: settingsReducer,
    auth: authReducer,
});
