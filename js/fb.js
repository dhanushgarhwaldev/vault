/* one Firebase app, shared by auth + Firestore */
import {initializeApp} from "https://www.gstatic.com/firebasejs/10.14.1/firebase-app.js";
import {firebaseConfig} from "./config.js";
export const app=initializeApp(firebaseConfig);
