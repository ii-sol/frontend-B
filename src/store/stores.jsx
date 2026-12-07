import { combineReducers, configureStore } from "@reduxjs/toolkit";
import storage from "redux-persist/lib/storage";
import { getCookie } from "../services/cookie";
import { FLUSH, PAUSE, PERSIST, PURGE, REGISTER, REHYDRATE, createTransform, persistReducer, persistStore } from "redux-persist";

//reducers
import historyReducer from "./reducers/common/history";
import missionReducer from "./reducers/Mission/mission";
import userReducer from "./reducers/Auth/user";
import accountReducer from "./reducers/Account/account";
import familyReducer from "./reducers/common/family";
import managementReducer from "./reducers/common/management";
import allowanceReducer from "./reducers/Allowance/allowance";
import investReducer from "./reducers/Invest/invest";
import portfolioReducer from "./reducers/Invest/portfolio";
import suggestDetailReducer from "./reducers/Invest/suggestDetail";
import notiReducer from "./reducers/Noti/notification";

const userSession = createTransform(
  ({ accessToken, refreshToken, ...profile }) => profile,
  (profile) => ({
    ...profile,
    accessToken: getCookie("accessToken"),
    refreshToken: getCookie("refreshToken"),
  }),
  { whitelist: ["user"] },
);

const rootPersistConfig = {
  key: "isol-parent",
  transforms: [userSession],
  storage: storage,
  whitelist: ["invest", "user"],
};

const rootReducer = persistReducer(
  rootPersistConfig,
  combineReducers({
    history: historyReducer,
    mission: missionReducer,
    user: userReducer,
    account: accountReducer,
    family: familyReducer,
    management: managementReducer,
    allowance: allowanceReducer,
    invest: investReducer,
    portfolio: portfolioReducer,
    suggestDetail: suggestDetailReducer,
    noti: notiReducer,
  })
);

export const store = configureStore({
  reducer: rootReducer,
  middleware: (getDefaultMiddleware) =>
    getDefaultMiddleware({
      serializableCheck: {
        ignoreActions: [FLUSH, REHYDRATE, PAUSE, PERSIST, PURGE, REGISTER],
      },
    }),
});

export const persistor = persistStore(store);
