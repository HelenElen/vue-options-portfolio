import { createRouter, createWebHashHistory } from "vue-router";
import FeedPage from "./views/FeedPage.vue";
import FriendsPage from "./views/FriendsPage.vue";
import UserPage from "./views/UserPage.vue";

export default createRouter({
  history: createWebHashHistory(),
  routes: [
    { path: "/", redirect: "/feed" },
    { path: "/feed", name: "feed", component: FeedPage },
    { path: "/friends", name: "friends", component: FriendsPage },
    { path: "/user/:username", name: "user", component: UserPage, props: true },
    { path: "/:pathMatch(.*)*", redirect: "/feed" },
  ],
});
