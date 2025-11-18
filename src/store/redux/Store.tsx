
import { combineReducers, configureStore, Reducer } from '@reduxjs/toolkit';
import themeReducer from '../../model/theme/themeSlice';
import logger from 'redux-logger';
import AuthSlice from './sliceStore/authSlice';
import AppSlice from './sliceStore/appSlice';

const appReducer: any = combineReducers({
  theme: themeReducer,
  auth: AuthSlice,
  appSlice: AppSlice
});

const rootReducer: Reducer | any = (state: RootState, action: any) => {
  if (action.type === 'resetRedux/resetReduxState') {
    state = {} as RootState;
  }
  return appReducer(state, action);
};

export const store = configureStore({
  reducer: rootReducer,
  middleware: getDefaultMiddleware =>
    getDefaultMiddleware({
      immutableCheck: false,
      serializableCheck: false,
    }).concat(logger),
});

// Infer the `RootState` and `AppDispatch` types from the store itself
export type RootState = ReturnType<typeof appReducer>;

// Inferred type: {posts: PostsState, comments: CommentsState, users: UsersState}
export type AppDispatch = typeof store.dispatch;
