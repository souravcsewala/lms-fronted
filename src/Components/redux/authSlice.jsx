import { createSlice } from "@reduxjs/toolkit";
import {jwtDecode} from "jwt-decode"; 


const loadFromLocalStorage = () => {
  try {
    const serializedState = localStorage.getItem("authState");
    return serializedState ? JSON.parse(serializedState) : null;
  } catch (err) {
    console.error("Error loading state from localStorage", err);
    return null;
  }
};


const persistedState = loadFromLocalStorage() || {
  isAuthenticated: false,
  role: "",
  fullName: "",
  email: "",
  id: "",
  accessToken: "",
 
 
  phone: "",
};

const authSlice = createSlice({
  name: "auth",
  initialState: persistedState,
  reducers: {
    login: (state, action) => {
      state.isAuthenticated = true;
      state.role = action.payload.user.role;
      state.fullName = action.payload.user.fullname;
      state.email = action.payload.user.email;
      state.id = action.payload.user._id;
      state.accessToken = action.payload.token;
      
     null;
      state.phone = action.payload.user.phone;

      
      localStorage.setItem("authState", JSON.stringify(state));
    },
    logout: (state) => {
      state.isAuthenticated = false;
      state.role = "";
      state.fullName = "";
      state.email = "";
      state.id = "";
      state.accessToken = "";
  
      state.phone = "";

     
      localStorage.removeItem("authState");
    },
    checkTokenExpiration: (state) => {
      const token = state.accessToken;

      if (token) {
        try {
          const decodedToken = jwtDecode(token);
          const currentTime = Math.floor(Date.now() / 1000); 

          if (decodedToken.exp > currentTime) {
            console.log("Token is still valid.");
          } else {
            console.warn("Token expired. Logging out.");
             alert("session expire ,please login again")
            state.isAuthenticated = false;
            state.role = "";
            state.fullName = "";
            state.email = "";
            state.id = "";
            state.accessToken = "";
          
      
            state.phone = "";

            localStorage.removeItem("authState");
          }
        } catch (err) {
          console.error("Error decoding token:", err);
          state.isAuthenticated = false;
          localStorage.removeItem("authState");
        }
      }
    },
  },
});

export const { login, logout, checkTokenExpiration } = authSlice.actions;
export default authSlice.reducer;
