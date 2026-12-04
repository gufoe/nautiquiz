<template>
  <div class="topic-picker">
    <div class="topic-grid" :style="{ '--cols': columns }">
      <button
        v-for="t in visibleTopics"
        :key="t.key"
        type="button"
        class="topic-tile"
        :class="{ 'is-active': modelValue.topic?.key === t.key }"
        :style="tileStyle(t)"
        :disabled="!counts.get(t.key)"
        :title="
          modelValue.topic?.key === t.key
            ? `${t.label} · tocca di nuovo per vedere tutti gli argomenti`
            : t.label
        "
        @click="toggle(t)"
      >
        <q-icon
          :name="t.icon"
          size="20px"
          :style="{ color: accent(t).color }"
        />
        <span class="topic-tile__label">{{ t.short }}</span>
        <span class="topic-tile__count">{{ counts.get(t.key) ?? 0 }}</span>
      </button>
    </div>

    <q-select
      v-if="modelValue.topic && modelValue.topic.subtopics.length"
      class="nq-field"
      popup-content-class="nq-popup"
      dense
      outlined
      emit-value
      map-options
      options-dense
      :model-value="modelValue.subtopic"
      :options="subOptions"
      @update:model-value="onSubtopic"
    >
      <template #option="{ itemProps, opt }">
        <q-item v-bind="itemProps">
          <q-item-section :class="{ 'text-grey-7': opt.value === CLEAR }">
            {{ opt.label }}
          </q-item-section>
          <q-item-section v-if="opt.count !== undefined" side>
            <span class="topic-tile__count">{{ opt.count }}</span>
          </q-item-section>
        </q-item>
        <q-separator v-if="opt.value === CLEAR" />
      </template>
    </q-select>
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue';
import { useQuasar } from 'quasar';
import { TOPICS, type QuizKind, type Topic } from '@nautiquiz/quiz-catalog';
import { countByTopic, topicAccent, type TopicFilter } from '@/lib/topics';

const props = defineProps<{
  kind: QuizKind;
  modelValue: TopicFilter;
  /** Question ids in the current pool (mode filter applied), used for counts. */
  ids: number[];
  /** Every question id of this quiz kind: topics with none at all are hidden. */
  allIds: number[];
}>();
const emit = defineEmits<{ 'update:modelValue': [TopicFilter] }>();
const $q = useQuasar();

const counts = computed(() => countByTopic(props.kind, props.ids));
const visibleTopics = computed(() => {
  const all = countByTopic(props.kind, props.allIds);
  return TOPICS[props.kind].filter((t) => all.get(t.key));
});
/** At most 4 tiles per row: 8 base topics → 2 rows, vela/carteggio → 1 row. */
const columns = computed(() => Math.min(4, visibleTopics.value.length));

/** Sentinel option value: leave the topic and show every question. */
const CLEAR = '__all__';
const subOptions = computed(() => {
  const t = props.modelValue.topic;
  if (!t) return [];
  return [
    { label: 'Tutti gli argomenti', value: CLEAR },
    {
      label: `Tutto ${t.short}`,
      value: null,
      count: counts.value.get(t.key) ?? 0,
    },
    ...t.subtopics.map((s) => {
      const count = counts.value.get(`${t.key}/${s.key}`) ?? 0;
      return { label: s.label, value: s.key, count, disable: !count };
    }),
  ];
});
function onSubtopic(value: string | null) {
  if (value === CLEAR) select(null, null);
  else select(props.modelValue.topic, value);
}

const accent = (t: Topic) => topicAccent(t, $q.dark.isActive);
function tileStyle(t: Topic) {
  if (props.modelValue.topic?.key !== t.key) return {};
  const a = accent(t);
  return { color: a.color, backgroundColor: a.tint, borderColor: a.border };
}
function select(topic: Topic | null, subtopic: string | null) {
  emit('update:modelValue', { topic, subtopic });
}
/** Tapping the active tile again clears the filter. */
function toggle(t: Topic) {
  select(props.modelValue.topic?.key === t.key ? null : t, null);
}
</script>

<style scoped>
.topic-picker {
  display: flex;
  flex-direction: column;
  gap: 8px;
  width: 100%;
  max-width: 440px;
  margin: 0 auto;
}
.topic-grid {
  display: grid;
  grid-template-columns: repeat(var(--cols), minmax(0, 1fr));
  gap: 6px;
}
.topic-tile {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 1px;
  min-width: 0;
  padding: 7px 4px 5px;
  border: 1px solid var(--nq-border);
  border-radius: var(--nq-radius);
  background: transparent;
  color: rgba(0, 0, 0, 0.75);
  font: inherit;
  line-height: 1.2;
  cursor: pointer;
  transition:
    background-color 0.15s,
    border-color 0.15s;
}
.topic-tile:hover:not(:disabled) {
  background-color: var(--nq-hover);
}
.topic-tile:disabled {
  opacity: 0.4;
  cursor: default;
}
.topic-tile__label {
  max-width: 100%;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
  font-size: 12px;
  font-weight: 600;
}
.topic-tile__count {
  font-size: 11px;
  opacity: 0.6;
  font-variant-numeric: tabular-nums;
}
.body--dark .topic-tile {
  color: rgba(255, 255, 255, 0.82);
}
.body--dark .topic-tile:hover:not(:disabled) {
  background-color: var(--nq-hover);
}
</style>
