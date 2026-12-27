import { createContext, useContext } from "react";

const Context = createContext(false);
export const NewYearProvider = Context.Provider;
/** The New Year mode is on: snow lies on the island and on the map, see lib/newYearStore.ts */
export const useNewYear = () => useContext(Context);
