import { configureStore } from "@reduxjs/toolkit";
import { peopleApi } from "@/src/lib/services/rtk/peopleApi";
import { publicationsApi } from "@/src/lib/services/rtk/publicationsApi";
import { projectsApi } from "@/src/lib/services/rtk/projectsApi";
import { servicesApi } from "@/src/lib/services/rtk/servicesApi";
import { researchThemesApi } from "@/src/lib/services/rtk/researchThemesApi";
import { opportunitiesApi } from "@/src/lib/services/rtk/opportunitiesApi";
import { newsApi } from "@/src/lib/services/rtk/newsApi";
import { usersApi } from "@/src/lib/services/rtk/usersApi";
import { settingsApi } from "@/src/lib/services/rtk/settingsApi";
import { mediaApi } from "@/src/lib/services/rtk/mediaApi";
import { contactApi } from "@/src/lib/services/rtk/contactApi";
import uiReducer from "@/src/lib/redux/slices/uiSlice";
import notificationsReducer from "@/src/lib/redux/slices/notificationsSlice";

export const store = configureStore({
  reducer: {
    ui: uiReducer,
    notifications: notificationsReducer,
    [peopleApi.reducerPath]: peopleApi.reducer,
    [publicationsApi.reducerPath]: publicationsApi.reducer,
    [projectsApi.reducerPath]: projectsApi.reducer,
    [servicesApi.reducerPath]: servicesApi.reducer,
    [researchThemesApi.reducerPath]: researchThemesApi.reducer,
    [opportunitiesApi.reducerPath]: opportunitiesApi.reducer,
    [newsApi.reducerPath]: newsApi.reducer,
    [usersApi.reducerPath]: usersApi.reducer,
    [settingsApi.reducerPath]: settingsApi.reducer,
    [mediaApi.reducerPath]: mediaApi.reducer,
    [contactApi.reducerPath]: contactApi.reducer,
  },
  middleware: (getDefaultMiddleware) =>
    getDefaultMiddleware().concat(
      peopleApi.middleware,
      publicationsApi.middleware,
      projectsApi.middleware,
      servicesApi.middleware,
      researchThemesApi.middleware,
      opportunitiesApi.middleware,
      newsApi.middleware,
      usersApi.middleware,
      settingsApi.middleware,
      mediaApi.middleware,
      contactApi.middleware
    ),
});

export type RootState = ReturnType<typeof store.getState>;
export type AppDispatch = typeof store.dispatch;
