import { createSlice } from '@reduxjs/toolkit';
import type { PayloadAction } from '@reduxjs/toolkit';
import { RootState } from '../Store';
import { UserProfileDataType } from '@/types';

const initialState: any = {
  USER: {} as UserProfileDataType
};

export const AuthSlice = createSlice({
  name: 'AuthSlice',
  initialState,
  reducers: {
    setUser: (state, action: PayloadAction<any>) => {
      state.USER = action.payload;
    },
    updateUser:(state, action: PayloadAction<any>) => {
      state.USER = {...state.USER,...action.payload};
    },

    // added logout for logout api call
    logoutAuth: state => {
      Object.assign(state, initialState);
    },
  },
});

export const {
  setUser,
  logoutAuth,
  updateUser
} = AuthSlice.actions;


export default AuthSlice.reducer;
