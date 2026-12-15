<template>
  <!--
    [Claude] The Scheduler of WFM (Figma "🧩 Scheduler"): agents in rows, days or hours in columns.
    The skeleton the small parts plug into: controls, agents column, cells and the Forecast row
    come by slots now and by their own components later.
  -->
  <section
    class="scheduler"
    :class="{ 'scheduler--forecast-collapsed': forecastCollapsed }"
  >
    <div
      v-if="$slots.controls"
      class="scheduler__controls"
    >
      <slot name="controls" />
    </div>

    <div class="scheduler__calendar">
      <component
        :is="viewComponent"
        v-bind="viewProps"
        @change="calendarDays = $event"
      >
        <!-- [Claude] A slot goes to the view only when given: the view keeps its default otherwise. -->
        <template
          v-if="$slots['agents-header'] || hasForecast"
          #agents-header="scope"
        >
          <!-- [Claude] The Forecast row: its label at the bottom of the corner, a cell under each column. -->
          <div
            v-if="hasForecast"
            class="scheduler__corner"
          >
            <slot
              name="agents-header"
              v-bind="scope"
            />
            <forecast-bar-label v-model:collapsed="forecastCollapsed" />
          </div>
          <slot
            v-else
            name="agents-header"
            v-bind="scope"
          />
        </template>

        <template
          v-if="$slots.agent"
          #agent="scope"
        >
          <slot
            name="agent"
            v-bind="scope"
          />
        </template>

        <template
          v-if="$slots.cell"
          #cell="scope"
        >
          <slot
            name="cell"
            v-bind="scope"
          />
        </template>

        <template
          v-if="hasForecast"
          #forecast-row="scope"
        >
          <forecast-bar-cell :cell="getForecastCell(scope)" />
        </template>
      </component>
    </div>
  </section>
</template>

<script setup lang="ts">
import '../css/_variables.css';

import { computed, ref, watch } from 'vue';

import { SchedulerView } from '../../../enums/SchedulerView/SchedulerView';
import type {
	SchedulerDate,
	SchedulerForecast,
	SchedulerPeriod,
	SchedulerRange,
	SchedulerResource,
	SchedulerTimeline,
} from '../types/scheduler.types';
import ForecastBarCell from './_internals/forecast-bar/forecast-bar-cell.vue';
import ForecastBarLabel from './_internals/forecast-bar/forecast-bar-label.vue';
import SchedulerDayView from './_internals/views/scheduler-day-view.vue';
import SchedulerMonthView from './_internals/views/scheduler-month-view.vue';
import SchedulerWeekView from './_internals/views/scheduler-week-view.vue';

const props = withDefaults(
	defineProps<{
		view?: SchedulerView;
		/** [Claude] A day inside the period to show, `YYYY-MM-DD`. */
		date: SchedulerDate;
		resources?: SchedulerResource[];
		/** [Claude] The schedule period: days outside it are disabled. */
		range?: SchedulerRange;
		/** [Claude] The time scale of the Day view, minutes from midnight. */
		timeline?: SchedulerTimeline;
		locale?: string;
		/**
		 * [Claude] The cells of the Forecast row, counted by the page. With them, the row is shown
		 * under the days (hours); `null` (not read yet) has no row.
		 */
		forecast?: SchedulerForecast | null;
	}>(),
	{
		view: SchedulerView.Week,
		resources: () => [],
	},
);

defineSlots<{
	/** [Claude] Above the calendar: date navigation and the view switch (Scheduler controls). */
	controls?: () => unknown;
	/** [Claude] The top left corner, above the agents column. */
	'agents-header'?: (scope: Record<string, unknown>) => unknown;
	/** [Claude] A row label of the agents column; the agent's name by default. */
	agent?: (scope: Record<string, unknown>) => unknown;
	/** [Claude] One cell: an agent on a day (Week, Month) or in an hour (Day). */
	cell?: (scope: Record<string, unknown>) => unknown;
}>();

const emit = defineEmits<{
	/** [Claude] The first and the last shown day: on mount and on every change, e.g. to read data for them. */
	change: [
		period: SchedulerPeriod,
	];
}>();

// [Claude] The days QCalendar shows: the view gives them on mount and on every change.
const calendarDays = ref<SchedulerDate[]>([]);

// [Claude] Another view mounts and gives its own days: the old ones must not be read meanwhile.
watch(
	() => props.view,
	() => {
		calendarDays.value = [];
	},
);

watch(
	() => calendarDays.value.join(),
	() => {
		const days = calendarDays.value;
		if (!days.length) return;
		emit('change', {
			from: days[0],
			to: days[days.length - 1],
		});
	},
);

/** [Claude] Figma "Forecast row", State=Collapsed: lower bars without numbers. */
const forecastCollapsed = defineModel<boolean>('forecastCollapsed', {
	default: false,
});

const hasForecast = computed(() => props.forecast != null);

// [Claude] Bar heights are shares of the biggest value of the row, the forecasts of the Day hours included.
const forecastMax = computed(() =>
	Math.max(
		0,
		...Object.values(props.forecast ?? {}).flatMap(({ hourForecast, bars }) => [
			hourForecast ?? 0,
			...bars.map(({ value }) => value),
		]),
	),
);

const getBarPercent = (value: number) =>
	value > 0 && forecastMax.value > 0
		? Math.min(100, (value / forecastMax.value) * 100)
		: 0;

// [Claude] Day finds the cell of a column by its hour, Week and Month by its day.
const getForecastCell = (scope?: {
	timestamp?: {
		date?: string;
		hour?: number;
	};
}) => {
	const key =
		props.view === SchedulerView.Day
			? scope?.timestamp?.hour
			: scope?.timestamp?.date;
	const cell = key == null ? undefined : props.forecast?.[key];
	return (
		cell && {
			...cell,
			bars: cell.bars.map((bar) => ({
				...bar,
				percent: getBarPercent(bar.value),
			})),
		}
	);
};

const VIEW_COMPONENTS = {
	[SchedulerView.Day]: SchedulerDayView,
	[SchedulerView.Week]: SchedulerWeekView,
	[SchedulerView.Month]: SchedulerMonthView,
};

const viewComponent = computed(() => VIEW_COMPONENTS[props.view]);

const viewProps = computed(() => {
	const common = {
		date: props.date,
		resources: props.resources,
		locale: props.locale,
	};
	return props.view === SchedulerView.Day
		? {
				...common,
				timeline: props.timeline,
			}
		: {
				...common,
				range: props.range,
			};
});
</script>

<style scoped>
.scheduler {
  display: flex;
  flex-direction: column;
  height: 100%;
  min-height: 0;
}

.scheduler__calendar {
  flex: 1 1 auto;
  min-height: 0;
}

/* [Claude] Figma "Forecast row", State=Collapsed: the bars stay, the numbers go, and so does their line. */
.scheduler--forecast-collapsed :deep(.forecast-bar-item__value),
.scheduler--forecast-collapsed :deep(.forecast-bar-cell__hour) {
  display: none;
}

.scheduler--forecast-collapsed :deep(.forecast-bar-cell__bars) {
  height: var(--forecast-item-max-height);
}

.scheduler__corner {
  display: flex;
  flex-direction: column;
  justify-content: flex-end;
  height: 100%;
}
</style>
