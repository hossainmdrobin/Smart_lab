import { createSlice, PayloadAction } from "@reduxjs/toolkit";

export type FlashType = "error" | "warning" | "success" | "info";

export interface Flash {
  id: string;
  type: FlashType;
  message: string;
  duration?: number;
}

interface NotificationsState {
  flashes: Flash[];
}

const initialState: NotificationsState = {
  flashes: [],
};

let flashIdCounter = 0;

function generateFlashId(): string {
  flashIdCounter += 1;
  return `flash-${Date.now()}-${flashIdCounter}-${Math.random().toString(36).slice(2, 8)}`;
}

export const notificationsSlice = createSlice({
  name: "notifications",
  initialState,
  reducers: {
    pushFlash: (
      state,
      action: PayloadAction<Omit<Flash, "id">>,
    ) => {
      const flash: Flash = { id: generateFlashId(), ...action.payload };
      state.flashes.push(flash);
    },
    dismissFlash: (state, action: PayloadAction<string>) => {
      state.flashes = state.flashes.filter((flash) => flash.id !== action.payload);
    },
    clearFlashes: (state) => {
      state.flashes = [];
    },
  },
});

export const { pushFlash, dismissFlash, clearFlashes } = notificationsSlice.actions;
export default notificationsSlice.reducer;
