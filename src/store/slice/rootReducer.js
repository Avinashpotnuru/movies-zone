import restApi from "../api/restApis";
import accountApi from "../api/accountApis";

const rootReducer = {
  [restApi.reducerPath]: restApi.reducer,
  [accountApi.reducerPath]: accountApi.reducer,
};

export default rootReducer;
