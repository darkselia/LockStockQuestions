import { createRouter, createWebHistory } from 'vue-router';
import { loadEpisodePage, loadRulesPage, loadNotFoundPage } from './asyncViews';
import { useQuestionsStore } from '@/stores/questions';
import MainPage from '@/views/MainPage.vue';

const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
  routes: [
    {
      path: '/',
      name: 'home',
      component: MainPage,
    },
    {
      path: '/episode/:id',
      name: 'episode',
      component: loadEpisodePage,
    },
    {
      path: '/collection/:id',
      name: 'collection',
      component: loadEpisodePage,
    },
    {
      path: '/rules',
      name: 'rules',
      component: loadRulesPage,
    },
    {
      path: '/:pathMatch(.*)*',
      name: 'not-found',
      component: loadNotFoundPage,
    },
  ],
  scrollBehavior(to, from, savedPosition) {
    if (savedPosition) {
      return savedPosition;
    }
    if (to.hash) {
      return {
        el: to.hash,
        top: 64,
        behavior: 'smooth',
      };
    }
    if (to.path === from.path) {
      return false;
    }
    return { left: 0, top: 0 };
  },
});

router.beforeEach(async(to) => {
  const questionsStore = useQuestionsStore();
  if (to.name === 'collection' && !Object.prototype.hasOwnProperty.call(questionsStore.collections, String(to.params.id))) {
    return '/404';
  }
  if (questionsStore.allQuestions === null) {
    await questionsStore.loadQuestions();
  }
  return true;
});


export default router;
