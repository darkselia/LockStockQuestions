<script setup lang="ts">
import { computed, nextTick, onMounted, ref } from 'vue';
import { useRoute, useRouter } from 'vue-router';
import type { QuestionRecord } from '@/types/types';
import { useQuestionsStore } from '@/stores/questions';
import DetailItem from '@/components/DetailItem.vue';
import ContentTags from '@/components/ContentTags.vue';
import SeasonalHeader from '@/components/seasonal/SeasonalHeader.vue';
import { useSeoMeta } from '@/composables/useSeoMeta.ts';
import { buildAbsoluteUrl } from '@/constants/seo.ts';
import { useDisplay } from 'vuetify';
import { getEpisodeVideo } from '@/utils/episodeVideo';

const route = useRoute();
const router = useRouter();
const questionsStore = useQuestionsStore();
const display = useDisplay();

const episodeId = computed(() => String(route.params.id ?? ''));
const isCollection = computed(() => route.name === 'collection');
const collection = computed(() => questionsStore.collections[episodeId.value]);
const questions = computed<QuestionRecord[]>(() => isCollection.value
  ? questionsStore.getCollectionQuestions(episodeId.value)
  : questionsStore.getByVideo(episodeId.value) ?? []);
const episodeIndex = computed(() => isCollection.value ? -1 : questionsStore.episodeIds.indexOf(episodeId.value));
const previousEpisode = computed(() => questionsStore.episodeIds[episodeIndex.value - 1]);
const nextEpisode = computed(() => episodeIndex.value < 0
  ? undefined
  : questionsStore.episodeIds[episodeIndex.value + 1]);
const episodeTags = computed(() => isCollection.value
  ? questions.value.some(q => q.tags?.includes('adult')) ? ['adult' as const] : []
  : questionsStore.getEpisodeTags(episodeId.value));
const episodeVideo = computed(() => isCollection.value ? undefined : getEpisodeVideo(questionsStore.getEpisodeVideoUrl(episodeId.value)));
const questionVideos = computed(() => Object.fromEntries(questions.value
  .filter(question => question.tags?.includes('video'))
  .map(question => [ question['question-id'], getEpisodeVideo(question.question.match(/https:\/\/[^\s)]+/)?.[0]) ])));
const allowedIds = new Set(questions.value.map(q => String(q['question-id'])));

useSeoMeta(() => ({
  title: isCollection.value ? collection.value?.title ?? 'Подборка' : `Выпуск №${episodeId.value}: вопросы и ответы`,
  description: isCollection.value
    ? `Вопросы и ответы из подборки «${collection.value?.title}».`
    : `Вопросы, подсказки и ответы из выпуска №${episodeId.value} шоу «Лок Сток», собранные в фанатском хранилище.`,
  canonical: buildAbsoluteUrl(route.path),
}));


const openPanels = ref<string[]>([]);
const panelModel = computed<string[]>({
  get() {
    return openPanels.value;
  },
  set(ids) {
    const normalized = Array.from(new Set(ids.map(id => String(id)))).filter(id => allowedIds.has(id));

    normalized.sort((a, b) => a.localeCompare(b, undefined, { numeric: true }));

    const normalizedSet = new Set(normalized);
    const closed = openPanels.value.filter(id => !normalizedSet.has(id));
    resetRevealForIds(closed);

    openPanels.value = normalized;
    syncQueryFromPanels(normalized);
  },
});

type RevealState = { hint1: boolean; hint2: boolean; answer: boolean };
const revealMap = ref<Record<string, RevealState>>({});

const hintsType = computed(() => {
  if (display.width.value <= 800) {
    return 'paragraph';
  } else if (display.width.value <= 1024) {
    return 'sentences';
  } else {
    return 'list-item';
  }
});

questions.value.forEach(q => {
  revealMap.value[String(q['question-id'])] = { hint1: false, hint2: false, answer: false };
});


function isRevealed(id: string, key: keyof RevealState) {
  return Boolean(revealMap.value[id]?.[key]);
}

function revealOne(id: string, key: keyof RevealState) {
  if (!revealMap.value[id]) {
    return;
  }
  revealMap.value[id][key] = true;
}

function getRevealHandler(id: string, key: keyof RevealState) {
  return function() {
    revealOne(id, key);
  };
}

function syncQueryFromPanels(ids: string[]) {
  const query = { ...route.query };
  if (ids.length) {
    query.questions = ids.join(',');
  } else {
    delete query.questions;
  }
  router
    .replace({ path: route.path, query })
    .catch(function() {
      return undefined;
    });
}

function parseQueryToPanels() {
  const raw = route.query.questions;
  const rawList = typeof raw === 'string'
    ? raw.split(',')
    : Array.isArray(raw)
      ? raw.flatMap(function(value) {
        return String(value);
      })
      : [];
  const allowedIds = new Set(questions.value.map(function(q) {
    return String(q['question-id']);
  }));
  const parsed = Array.from(new Set(rawList)).filter(function(id) {
    return allowedIds.has(id);
  })
    .sort(function(a, b) {
      return a.localeCompare(b, undefined, { numeric: true });
    });
  openPanels.value = parsed;
  return parsed;
}

function resetRevealForIds(ids: string[]) {
  ids.forEach(function(id) {
    revealMap.value[id] = { hint1: false, hint2: false, answer: false };
  });
}

function hasText(value: unknown) {
  if (value === null || value === undefined || value === '-') {
    return false;
  }
  return String(value).trim().length > 0;
}

onMounted(() => {
  const parsed = parseQueryToPanels();
  if (parsed.length === 1) {
    const targetId = 'question-' + parsed[0];
    nextTick(function() {
      requestAnimationFrame(function() {
        const target = document.getElementById(targetId);
        if (!target) {
          return;
        }

        const top = target.getBoundingClientRect().top + window.scrollY - 60;
        window.scrollTo({ top, behavior: 'smooth' });
      });
    });
  }
});
</script>

<template>
  <v-alert
    closable
    type="info"
    border="start"
    class="episode-alert"
    icon="mdi-information"
    variant="tonal"
  >
    Если заметили ошибку, пропущенную отметку или хотите добавить вопрос, напишите на почту внизу страницы.
    {{ isCollection ? 'Укажите название подборки и ID вопроса.' : 'Укажите номер выпуска и номер вопроса, если он есть.' }}
  </v-alert>

  <section class="page-shell">
    <SeasonalHeader :variant="isCollection ? 'collection' : 'episode'" class="page-header">
      <div v-if="isCollection" class="episode-title collection-heading">
        <h1>{{ collection?.title }}</h1>
        <ContentTags :tags="episodeTags" episode />
      </div>
      <div v-else class="episode-heading">
        <v-btn
          v-if="previousEpisode"
          :to="{ name: 'episode', params: { id: previousEpisode } }"
          :aria-label="'Предыдущий выпуск № ' + previousEpisode"
          class="episode-nav episode-nav--previous"
          prepend-icon="mdi-chevron-left"
          variant="outlined"
          color="primary"
        >
          № {{ previousEpisode }}
        </v-btn>
        <div class="episode-title">
          <p class="eyebrow">
            Выпуск
          </p>
          <h1>№ {{ episodeId }}</h1>
          <ContentTags :tags="episodeTags" episode />
        </div>
        <v-btn
          v-if="nextEpisode"
          :to="{ name: 'episode', params: { id: nextEpisode } }"
          :aria-label="'Следующий выпуск № ' + nextEpisode"
          class="episode-nav episode-nav--next"
          append-icon="mdi-chevron-right"
          variant="outlined"
          color="primary"
        >
          № {{ nextEpisode }}
        </v-btn>
      </div>
      <p v-if="!isCollection" class="subtitle">
        Вопросы, подсказки и ответы из фанатского хранилища «Лок Сток»
      </p>
    </SeasonalHeader>

    <div v-if="!questions.length" class="empty-state">
      <p>Для выпуска № {{ episodeId }} вопросов не загружено.</p>
    </div>

    <v-expansion-panels
      v-else
      v-model="panelModel"
      multiple
      variant="popout"
      class="custom-panels"
    >
      <v-expansion-panel
        v-for="(question, idx) in questions"
        :key="question['question-id']"
        :value="String(question['question-id'])"
        :id="'question-' + question['question-id']"
        class="question-panel"
      >
        <v-expansion-panel-title>
          <div class="panel-title">
            <span class="panel-index">#{{ idx + 1 }}</span>
            <span class="panel-question">
              <ContentTags :tags="question.tags ?? []" />
              {{ question.question }}
            </span>
            <span style="font-size: 10px">ID{{ question['question-id'] }}</span>
          </div>
        </v-expansion-panel-title>
        <v-expansion-panel-text>
          <div class="answer-card">
            <template v-if="isCollection">
              <RouterLink
                v-if="questionsStore.getQuestionEpisode(question['question-id'])"
                :to="{ name: 'episode', params: { id: questionsStore.getQuestionEpisode(question['question-id']) },
                       query: { questions: question['question-id'] } }"
              >
                Выпуск № {{ questionsStore.getQuestionEpisode(question['question-id']) }}
              </RouterLink>
              <span v-else>Авторский вопрос</span>
            </template>
            <a
              v-if="questionVideos[question['question-id']]"
              :href="questionVideos[question['question-id']]?.watchUrl"
              target="_blank"
              rel="noopener noreferrer"
            >Посмотреть видео к вопросу</a>
            <DetailItem
              v-if="hasText(question.hint1)"
              :text="String(question.hint1 ?? '')"
              :revealed="isRevealed(String(question['question-id']), 'hint1')"
              :on-reveal="getRevealHandler(String(question['question-id']), 'hint1')"
              :skeleton-type="hintsType"
              label="Подсказка 1"
            />

            <DetailItem
              v-if="hasText(question.hint2)"
              :text="String(question.hint2 ?? '')"
              :revealed="isRevealed(String(question['question-id']), 'hint2')"
              :on-reveal="getRevealHandler(String(question['question-id']), 'hint2')"
              :skeleton-type="hintsType"
              label="Подсказка 2"
            />

            <DetailItem
              v-if="hasText(question.answer)"
              :text="String(question.answer ?? '')"
              :revealed="isRevealed(String(question['question-id']), 'answer')"
              :on-reveal="getRevealHandler(String(question['question-id']), 'answer')"
              label="Ответ"
              skeleton-type="list-item"
            />

            <DetailItem
              v-if="hasText(question['answer-comm'])"
              :text="String(question['answer-comm'] ?? '')"
              :revealed="isRevealed(String(question['question-id']), 'answer')"
              :on-reveal="getRevealHandler(String(question['question-id']), 'answer')"
              label="Комментарий к ответу"
              skeleton-type="paragraph"
            />
          </div>
        </v-expansion-panel-text>
      </v-expansion-panel>
    </v-expansion-panels>

    <section v-if="episodeVideo" class="episode-video" aria-labelledby="episode-video-title">
      <div class="episode-video-header">
        <h2 id="episode-video-title">
          Видео выпуска
        </h2>
        <a :href="episodeVideo.watchUrl" target="_blank" rel="noopener noreferrer">
          Открыть в {{ episodeVideo.platform }}
        </a>
      </div>
      <iframe
        :src="episodeVideo.embedUrl"
        :title="'Выпуск № ' + episodeId + ' на ' + episodeVideo.platform"
        loading="lazy"
        referrerpolicy="strict-origin-when-cross-origin"
        allow="encrypted-media; fullscreen; picture-in-picture"
      />
    </section>
  </section>
</template>

<style scoped>
.page-shell {
  width: min(100%, 1200px);
  margin: 0 auto;
  padding: 32px 20px 48px;
  display: flex;
  flex-direction: column;
  gap: 20px;
}

.page-header {
  display: flex;
  flex-direction: column;
  margin-left: 16px;
  padding-bottom: 20px;
  border-bottom: 1px solid rgba(var(--v-theme-primary), 0.35);
}

.episode-heading {
  position: relative;
  z-index: 1;
  display: grid;
  grid-template-columns: 1fr auto 1fr;
  align-items: center;
  gap: 12px;
}

.episode-title {
  grid-column: 2;
  grid-row: 1;
  text-align: center;
}

.collection-heading h1 {
  overflow-wrap: anywhere;
}

.episode-nav {
  grid-row: 1;
}

.episode-nav--previous {
  grid-column: 1;
  justify-self: start;
}

.episode-nav--next {
  grid-column: 3;
  justify-self: end;
}

.subtitle {
  text-align: center;
}

.page-header h1 {
  font-size: 48px;
  color: rgb(var(--v-theme-primary-lighten-1));
  font-family: var(--font-display);
  font-weight: 600;
}

.eyebrow {
  letter-spacing: 0.25em;
  text-transform: uppercase;
  font-size: 0.75rem;
  font-weight: 700;
  color: rgba(var(--v-theme-on-background), 0.58);
}

.empty-state {
  padding: 24px;
  border-radius: 16px;
  background: rgb(var(--v-theme-surface));
  border: 1px solid rgb(var(--v-theme-surface-variant));
  color: rgb(var(--v-theme-on-surface-variant));
}

.panel-title {
  display: grid;
  grid-template-columns: auto 1fr 20px;
  gap: 12px;
  align-items: center;
  width: 100%;
  margin-right: 14px;
}

.panel-index {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 40px;
  height: 40px;
  border-radius: 2px;
  border: 1px solid rgba(var(--v-theme-primary), 0.65);
  background: rgba(var(--v-theme-primary), 0.1);
  color: rgb(var(--v-theme-primary-lighten-1));
  font-weight: 800;
  margin-top: -2px;
}

.panel-question {
  color: rgb(var(--v-theme-on-surface));
  font-weight: 600;
  line-height: 1.4;
  padding-top: 4px;
}

.panel-question :deep(.content-tags) {
  margin-right: 4px;
  vertical-align: middle;
}

.question-panel {
  border: 1px solid rgba(var(--v-theme-primary), 0.22);
  border-radius: 2px !important;
  background: linear-gradient(145deg, rgb(var(--v-theme-surface)), rgb(var(--v-theme-background))) !important;
  box-shadow: 0 10px 28px rgba(0, 0, 0, 0.22) !important;
}

.answer-card {
  display: grid;
  gap: 14px;
}

.episode-video {
  width: min(100%, 960px);
  margin: 12px auto 0;
  display: grid;
  gap: 12px;
}

.episode-video-header {
  display: flex;
  flex-wrap: wrap;
  align-items: baseline;
  justify-content: space-between;
  gap: 8px 16px;
}

.episode-video a,
.answer-card a {
  color: rgb(var(--v-theme-primary));
}

.episode-video iframe {
  display: block;
  width: 100%;
  aspect-ratio: 16 / 9;
  min-height: 200px;
  border: 1px solid rgba(var(--v-theme-primary), 0.35);
  background: rgb(var(--v-theme-surface));
}

.episode-alert {
  position: fixed;
  bottom: 24px;
  right: 24px;
  z-index: 100;
  max-width: 400px;
  width: 100%;
  font-size: 13px;
  line-height: 1.5;
  border-radius: 2px;
  background-color: rgb(var(--v-theme-surface)) !important;
  backdrop-filter: blur(10px);
  box-shadow: 0 8px 32px rgba(0, 0, 0, 0.15);
}


@media (max-width: 640px) {

  .page-shell {
    padding: 10px;
  }

  .page-header {
    margin-inline: 0;
  }

  .episode-nav {
    padding-inline: 8px;
    min-width: 64px;
  }

  .panel-title {
    grid-template-columns: auto 1fr 20px;
    gap: 10px;
  }

  .panel-index {
    width: 32px;
    height: 32px;
    font-size: 14px;
  }

  .panel-question {
    font-size: 0.90rem;
  }

  .episode-alert {
    bottom: 16px;
    right: 16px;
    left: 16px;
    width: auto;
    max-width: none;
  }
}
</style>
