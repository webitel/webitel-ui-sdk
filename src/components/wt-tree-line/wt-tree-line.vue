<template>
  <div
    class="wt-tree-line">
    <div class="wt-tree-line__icon-wrapper">
      <wt-icon
        v-for="(icon, index) in nestedIcons"
        :key="index"
        :icon="icon.icon"
        :class="{ hidden: icon.hidden }"
      />
      <wt-icon
        v-if="nestedLevel >= 1"
        :icon="lastChild ? 'tree-corner' : 'tree-cross'"
      />
      <wt-icon-btn
        v-if="children.length"
        :icon="collapsed ? 'plus' : 'minus'"
        @click="collapsed = !collapsed"
      />
    </div>
    <slot
      name="item-prefix"
      class="mr-1"
      :data="data"
      :root-data="rootData || data"
      :nested-level="nestedLevel"
      :active="displayActiveState"
      :has-children="!!children.length"
      :selected-parent="selectedParent"
    />
    <div
      :class="{
      active: displayActiveState,
      searched: props.data[props.searchedProp]
    }"
      class="wt-tree-line__label-wrapper"
      @click="selectElement"
    >
      <p class="wt-tree-line__label typo-body-1">
        {{ label }}
      </p>
      <wt-icon
        v-if="displayActiveState"
        icon="chat-message-status-sent"
      />
    </div>
  </div>
  <wt-expand-transition v-show="!collapsed">
    <div>
      <wt-tree-line
        v-for="(child, index) in children"
        :key="index"
        :model-value="modelValue"
        :data="child"
        :children-prop="childrenProp"
        :item-label="itemLabel"
        :item-data="itemData"
        :nested-level="nestedLevel + 1"
        :selected-parent="isSelected || selectedParent"
        :next-element="!!children[index + 1]"
        :nested-icons="displayIcons"
        :last-child="index === children.length - 1"
        :multiple="multiple"
        :allow-parent="allowParent"
        :root-data="rootData || data"
        @open-parent="onOpenParent"
        @update:model-value="emit('update:modelValue', $event)"
      >
        <template
          v-if="$slots['item-prefix']"
          #item-prefix="slotProps"
        >
          <slot
            name="item-prefix"
            v-bind="slotProps"
          />
        </template>
      </wt-tree-line>
    </div>
  </wt-expand-transition>
</template>

<script setup lang="ts">
import deepEqual from 'deep-equal';
import { computed, onMounted, ref, watch } from 'vue';

import WtExpandTransition from '../transitions/wt-expand-transition.vue';
import WtIcon from '../wt-icon/wt-icon.vue';
import WtIconBtn from '../wt-icon-btn/wt-icon-btn.vue';
import type { WtTreeNestedIcons } from './types/wt-tree-nested-icons.ts';
import type { WtTreeNode } from './types/wt-tree-node.ts';

const props = withDefaults(
	defineProps<{
		modelValue: WtTreeNode | WtTreeNode[] | null;
		data: WtTreeNode;
		itemLabel?: string | undefined;
		itemData?: string | undefined;
		childrenProp?: string;
		nestedLevel?: number;
		lastChild?: boolean;
		selectedParent?: boolean;
		nestedIcons?: WtTreeNestedIcons[];
		nextElement?: boolean;
		multiple?: boolean;
		allowParent?: boolean;
		/**
		 * 'It's a key in data object, which contains field what display searched elements. By this field, table will be opened to elements with this field value. '
		 */
		searchedProp?: string;
		rootData?: WtTreeNode;
	}>(),
	{
		nestedLevel: 0,
		childrenProp: 'children',
		lastChild: false,
		nextElement: false,
		selectedParent: false,
		multiple: false,
		allowParent: false,
		searchedProp: 'searched',
	},
);

const emit = defineEmits<{
	(e: 'openParent'): void;
	(e: 'update:modelValue', value: unknown): void;
}>();

// typed explicitly: the component renders itself, so inference would be circular
defineSlots<{
	'item-prefix'(props: Record<string, unknown>): unknown;
}>();

const children = computed<WtTreeNode[]>(
	() => props.data?.[props.childrenProp] ?? [],
);

const label = computed(() =>
	props.itemLabel ? props.data[props.itemLabel] : props.data,
);

const displayIcons = computed(() => {
	const icons = props.nestedIcons
		? [
				...props.nestedIcons,
			]
		: [];

	if (props.nestedLevel === 0) {
		return icons;
	}

	icons.push({
		icon: 'tree-line',
		hidden: !props.nextElement,
	});

	return icons;
});

const isMultipleItemsSelected = () => {
	if (!Array.isArray(props.modelValue)) {
		return false;
	}

	if (props.itemData) {
		return props.modelValue.includes(props.data[props.itemData]);
	}

	const match = props.modelValue.find((item) => deepEqual(item, props.data));
	return !!match;
};

const isSelected = computed(() => {
	if (props.multiple) {
		return isMultipleItemsSelected();
	}

	if (props.itemData) {
		return props.data[props.itemData] === props.modelValue;
	}

	return deepEqual(props.modelValue, props.data);
});

const displayActiveState = computed(() => {
	if (props.multiple) {
		return isSelected.value;
	}

	return isSelected.value || props.selectedParent;
});

const toggleSelectionWithChildren = (
	node: WtTreeNode,
	select: boolean,
	result: WtTreeNode[],
) => {
	const value = props.itemData ? node[props.itemData] : node;

	if (select) {
		if (!result.some((item) => deepEqual(item, value))) {
			result.push(value);
		}
	} else {
		const index = result.findIndex((item) => deepEqual(item, value));
		if (index !== -1) {
			result.splice(index, 1);
		}
	}

	if (
		node &&
		Array.isArray(node[props.childrenProp]) &&
		node[props.childrenProp].length
	)
		for (const child of node[props.childrenProp]) {
			toggleSelectionWithChildren(child, select, result);
		}
};

const deselectParents = (
	node: WtTreeNode,
	root: WtTreeNode,
	result: WtTreeNode[],
) => {
	const findAndDeselect = (
		current: WtTreeNode,
		parent: WtTreeNode | null,
	): boolean => {
		if (current === node) {
			if (parent) {
				const parentValue = props.itemData ? parent[props.itemData] : parent;
				const index = result.findIndex((item) => deepEqual(item, parentValue));
				if (index !== -1) {
					result.splice(index, 1);
				}
			}
			return true;
		}

		if (
			current &&
			Array.isArray(current[props.childrenProp]) &&
			current[props.childrenProp].length
		)
			for (const child of current[props.childrenProp]) {
				if (findAndDeselect(child, current)) {
					return true;
				}
			}

		return false;
	};

	findAndDeselect(root, null);
};

const setMultipleModelValueWithTree = () => {
	const isAlreadySelected = isSelected.value;
	const newArray = [
		...props.modelValue,
	];

	// Toggle current node + children
	toggleSelectionWithChildren(props.data, !isAlreadySelected, newArray);

	if (isAlreadySelected) {
		// If deselecting, also deselect parents
		deselectParents(props.data, props.rootData, newArray);
	}

	emit('update:modelValue', newArray);
};

const setMultipleModelValue = () => {
	const value = props.itemData ? props.data[props.itemData] : props.data;
	let existingIndex: number;

	if (props.itemData) {
		existingIndex = props.modelValue.indexOf(props.data[props.itemData]);
	} else {
		existingIndex = props.modelValue.findIndex((item: WtTreeNode) =>
			deepEqual(item, props.data),
		);
	}

	if (existingIndex === -1) {
		const newArray = [
			...props.modelValue,
		];
		newArray.push(value);
		emit('update:modelValue', newArray);
		return;
	}

	const newArray = [
		...props.modelValue,
	];
	newArray.splice(existingIndex, 1);
	emit('update:modelValue', newArray);
};

const selectElement = () => {
	if (props.multiple) {
		if (props.data[props.childrenProp]?.length) {
			setMultipleModelValueWithTree();
		} else {
			setMultipleModelValue();
		}
		return;
	}

	if (props.allowParent && !props.data[props.childrenProp])
		return emit(
			'update:modelValue',
			props.itemData ? props.data[props.itemData] : props.data,
		);

	if (props.data[props.childrenProp]?.length) {
		collapsed.value = !collapsed.value;
		return;
	}

	emit(
		'update:modelValue',
		props.itemData ? props.data[props.itemData] : props.data,
	);
};

const collapsed = ref(true);
const openParent = () => {
	if (props.nestedLevel > 0) {
		emit('openParent');
	}
};

const onOpenParent = () => {
	collapsed.value = false;
	openParent();
};

const hasSearchedElement = (data: WtTreeNode, nestedLevel = 0) => {
	// Check if the object itself has searched
	if (data[props.searchedProp] && nestedLevel) return true;

	// Check if the object has children
	if (Array.isArray(data[props.childrenProp])) {
		// Iterate through the array
		for (const child of data[props.childrenProp]) {
			// Recursively check nested objects
			if (hasSearchedElement(child, nestedLevel + 1)) {
				return true;
			}
		}
	}

	// If no match is found, return false
	return false;
};

onMounted(() => {
	if (isSelected.value) {
		openParent();
	}

	if (props.searchedProp && props.data[props.searchedProp]) {
		openParent();
	}
});

watch(
	() => props.modelValue,
	() => {
		if (isSelected.value) {
			openParent();
		}
	},
);
</script>

<style scoped>
.wt-tree-line {
  display: flex;
  align-items: flex-start;
}

.wt-tree-line__icon-wrapper {
  display: flex;
}

.wt-tree-line__label-wrapper {
  display: flex;
  align-items: center;
  transition: var(--transition);
  cursor: pointer;
  border-radius: var(--border-radius);
  padding: 0 var(--spacing-2xs);
  color: var(--wt-tree-item-on);
}

.wt-tree-line__label-wrapper:hover {
  background: var(--wt-tree-item-hover);
  color: var(--wt-tree-item-hover-on);
}

.wt-tree-line__label-wrapper.searched:not(.active) {
  background: var(--wt-tree-item-searched);
  color: var(--wt-tree-item-searched-on);
}

.wt-tree-line__label-wrapper.active {
  background: var(--wt-tree-item-active);
  color: var(--wt-tree-item-active-on);
}

.wt-tree-line__label {
  text-wrap: nowrap;
}
</style>
