import AsyncStorage from "@react-native-async-storage/async-storage";
import { useCallback,useEffect,useState } from "react";

export function usePersistedState <T>(key:string,initialValue:T){
    const [value , setValue]=useState<T>(initialValue);
    const [isHydrated ,setIsHydrated]=useState<boolean>(false);


    useEffect(()=>{
        let isMounted = true ;
        (async()=>{
try {
        const raw = await AsyncStorage.getItem(key);
if (raw !== null && isMounted) {
          const parsed: unknown = JSON.parse(raw);
          setValue(parsed as T);
        }
      } catch (err: unknown) {
        console.warn('Storage load failed:', err);
      } finally {
        if (isMounted) setIsHydrated(true);
      }
        })();
        return () => {
      isMounted = false;
    };
    }, [key]);

    const updateValue = useCallback(
        (updater:T |    ((prev:T)=>T)) =>{
            setValue((prev)=>{
                  const next = updater instanceof Function ? updater(prev) : updater;
        AsyncStorage.setItem(key, JSON.stringify(next)).catch((err: unknown) =>
          console.warn('Storage save failed:', err)
        );
        return next;
            })
        },[key])
         return [value, updateValue, isHydrated] as const;
}