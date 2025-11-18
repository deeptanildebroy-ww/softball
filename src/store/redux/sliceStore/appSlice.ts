import { OrderStatusType } from '@/types';
import { createSlice } from '@reduxjs/toolkit';
import type { PayloadAction } from '@reduxjs/toolkit';

const initialState: any = {
  FOOD_ORDER_STATUS_LIST: [] as OrderStatusType,
  ORDER_STATUS_LIST: [] as OrderStatusType,
  RESERVATION_STATUS_LIST: [] as OrderStatusType,
};

export const AppSlice = createSlice({
  name: 'AppSlice',
  initialState,
  reducers: {
    setFoodOrderStatusList: (state, action: PayloadAction<any>) => {
      state.FOOD_ORDER_STATUS_LIST = action.payload;
    },
    updateFoodOrderStatusList:(state, action: PayloadAction<any>) => {
      state.FOOD_ORDER_STATUS_LIST = {...state.FOOD_ORDER_STATUS_LIST,...action.payload};
    },
    setOrderStatusList: (state, action: PayloadAction<any>) => {
      state.ORDER_STATUS_LIST = action.payload;
    },
    updateStatusList:(state, action: PayloadAction<any>) => {
      state.ORDER_STATUS_LIST = {...state.ORDER_STATUS_LIST,...action.payload};
    },
    setReservationStatusList: (state, action: PayloadAction<any>) => {
      state.RESERVATION_STATUS_LIST = action.payload;
    },
    updateReservationStatusList:(state, action: PayloadAction<any>) => {
      state.RESERVATION_STATUS_LIST = {...state.RESERVATION_STATUS_LIST,...action.payload};
    },
  },
});

export const {
  setFoodOrderStatusList,
  updateFoodOrderStatusList,
  setOrderStatusList,
  updateStatusList,
  setReservationStatusList,
  updateReservationStatusList
} = AppSlice.actions;


export default AppSlice.reducer;
