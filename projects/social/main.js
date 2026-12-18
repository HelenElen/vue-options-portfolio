import { createApp } from "vue";
import App from "./App.vue";
import "../../shared/styles.css";
import router from "./router.js";

createApp(App).use(router).mount("#app");
