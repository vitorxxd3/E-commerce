import { createSlice, type PayloadAction } from "@reduxjs/toolkit";
import type { AccountProfile } from "@/types/modelosDaLoja";

export const demoAccountProfile: AccountProfile = {
  fullName: "Marina Alves",
  email: "marina@exemplo.com",
  phone: "(11) 98765-4321",
  address: {
    postalCode: "01310-100",
    street: "Avenida Paulista",
    number: "1000",
    complement: "Apto 52",
    district: "Bela Vista",
    city: "São Paulo",
    state: "SP",
  },
};

interface AccountState {
  signedInProfile: AccountProfile | null;
}

const initialState: AccountState = {
  signedInProfile: demoAccountProfile,
};

const accountSlice = createSlice({
  name: "account",
  initialState,
  reducers: {
    signIn(state, action: PayloadAction<AccountProfile>) {
      state.signedInProfile = action.payload;
    },
    signOut(state) {
      state.signedInProfile = null;
    },
    updateAccountProfile(state, action: PayloadAction<AccountProfile>) {
      state.signedInProfile = action.payload;
    },
    restoreAccountSession(state, action: PayloadAction<AccountProfile | null>) {
      state.signedInProfile = action.payload;
    },
  },
});

export const { signIn, signOut, updateAccountProfile, restoreAccountSession } = accountSlice.actions;
export const accountReducer = accountSlice.reducer;
