import { defineStore } from 'pinia';
import { computed, ref } from 'vue';
import type { EpisodeMetadata, QuestionsByVideo, Tag } from '@/types/types';
import episodeMetadata from '../../data/episodes.json';
import collectionData from '../../data/collections.json';
import type { QuestionRecord } from '@/types/types';

const QUESTIONS_JSON_URL = new URL('../../data/questions.json', import.meta.url);
const episodes = episodeMetadata as Record<string, EpisodeMetadata>;

export const useQuestionsStore = defineStore('questions', () => {
  const data = ref<QuestionsByVideo | null>(null);
  const loadPromise = ref<Promise<QuestionsByVideo> | null>(null);
  const allQuestions = computed(() => data.value);
  const episodeIds = computed(() => Object.keys(data.value ?? {}).sort((a, b) => Number(a) - Number(b)));
  const questionIndex = computed(() => {
    const index = new Map<number, { question: QuestionRecord; episodeId?: string }>();
    for (const [episodeId, questions] of Object.entries(data.value ?? {})) {
      for (const question of questions) index.set(question['question-id'], { question, episodeId });
    }
    for (const question of Object.values(collectionData.authorQuestions) as QuestionRecord[]) {
      index.set(question['question-id'], { question });
    }
    return index;
  });
  const collections: Record<string, { title: string; questionIds: number[] }> = collectionData.collections;

  function getCollectionQuestions(id: string) {
    return (collections[id]?.questionIds ?? []).flatMap(questionId => {
      const item = questionIndex.value.get(questionId);
      return item ? [item.question] : [];
    });
  }

  function getQuestionEpisode(id: number) {
    return questionIndex.value.get(id)?.episodeId;
  }
  const getByVideo = (videoId: string | number) => {
    if (!data.value) {
      return undefined;
    }
    const key = typeof videoId === 'number' ? String(videoId) : videoId;
    return data.value[key];
  };

  function getEpisodeTags(id: string): Tag[] {
    const tags = new Set(episodes[id]?.tags);
    if (getByVideo(id)?.some(question => question.tags?.includes('adult'))) {
      tags.add('adult');
    }
    return [...tags];
  }

  function getEpisodeVideoUrl(id: string) {
    return episodes[id]?.['video-url'];
  }

  async function loadQuestions(): Promise<QuestionsByVideo> {
    if (data.value) {
      return data.value;
    }
    if (loadPromise.value) {
      return loadPromise.value;
    }

    const request = (async() => {
      const response = await fetch(QUESTIONS_JSON_URL.href);
      if (!response.ok) {
        throw new Error(`Не удалось загрузить вопросы: ${response.status}`);
      }

      const payload = (await response.json()) as QuestionsByVideo;
      data.value = payload;
      return payload;
    })();

    loadPromise.value = request;

    try {
      return await request;
    } finally {
      loadPromise.value = null;
    }
  }

  return {
    allQuestions,
    episodeIds,
    collections,
    getCollectionQuestions,
    getQuestionEpisode,
    getByVideo,
    getEpisodeTags,
    getEpisodeVideoUrl,
    loadQuestions,
  };
});
