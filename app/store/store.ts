import { configureStore, combineReducers } from "@reduxjs/toolkit";
import { persistReducer, persistStore } from "redux-persist";
import storage from "redux-persist/lib/storage";
import  lifeReducer  from "./reducers/life.reducer";
import  lifeStateReducer  from "./reducers/lifeState.reducer";

// Combine reducers into a root reducer
const rootReducer = combineReducers({
  lifeReducer: lifeReducer,
  lifeStateReducer: lifeStateReducer,
});

// Define persist configuration 
const persistConfig = {
  key: "root",
  storage,
  whitelist: ["lifeReducer"], 
};

// Wrap the combined rootReducer with persistReducer
const persistedReducer = persistReducer(persistConfig, rootReducer);

export const store = configureStore({
  reducer: persistedReducer,
  middleware: (getDefaultMiddleware) =>
    getDefaultMiddleware({
      serializableCheck: {
        ignoredActions: ["persist/PERSIST", "persist/REHYDRATE"],
      },
    }),
});

// Optional: Export `persistor` to handle store persistence in your app
export const persistor = persistStore(store);

// Type definitions for RootState and AppDispatch
export type RootState = ReturnType<typeof store.getState>;
export type AppDispatch = typeof store.dispatch;