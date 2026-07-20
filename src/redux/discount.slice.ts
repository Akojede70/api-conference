import { createSlice } from "@reduxjs/toolkit";
import type { PayloadAction } from "@reduxjs/toolkit";
import type { Discount } from "../types/discount";

interface DiscountState {
  discounts: Discount[];
}

const initialState: DiscountState = {
  discounts: [],
};

const discountSlice = createSlice({
  name: "discount",
  initialState,
  reducers: {
    setDiscounts: (state, action: PayloadAction<{ data: Discount[] }>) => {
      state.discounts = action.payload.data;
    },
  },
});

export const { setDiscounts } = discountSlice.actions;
export default discountSlice.reducer;
