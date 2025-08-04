import {HOST_ADDRESS} from "@env"
import {create} from "zustand"

const useStore = create((set)=>({
  hostAddress : `${HOST_ADDRESS}`,
  isLogin:false,
  userEmail : null,
  setUserEmail : (prop)=>set(()=>({userEmail : prop})),
  setIsLogin : (prop)=>set(()=>({isLogin : prop})),
  ping: false ,
  setPing : (prop)=>set(()=>({ping : prop})),
  developerEmail : null ,
  setDeveloperEmail : (prop)=>set(()=>({developerEmail : prop})),
}))

export default useStore;