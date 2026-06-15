import { createContext, useContext } from 'react';

export const NavigationContext = createContext<(key: string) => void>(() => { });
export const useNavigate = () => useContext(NavigationContext);
