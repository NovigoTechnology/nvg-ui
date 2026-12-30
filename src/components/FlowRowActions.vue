<template>
  <div v-if="visibleActions.length" class="flex items-center justify-end gap-1">
    <Button
      v-for="action in primaryActions"
      :key="action.name"
      variant="ghost"
      :loading="executing"
      :disabled="disabled"
      :tooltip="__(action.tooltip || action.title)"
      :aria-label="__(action.tooltip || action.title)"
      @click.stop="onActionClick(action)"
    >
      <template #icon>
        <svg v-if="hasSpriteIcon(action.icon)" class="icon icon-sm" aria-hidden="true">
          <use :href="`#icon-${action.icon}`" />
        </svg>
        <span v-else class="text-xs font-semibold" aria-hidden="true">
          {{ initialsOf(__(action.title)) }}
        </span>
      </template>
    </Button>
    <Dropdown v-if="menuOptions.length" :options="menuOptions" align="end">
      <template #trigger>
        <Button
          variant="ghost"
          icon="lucide-more-horizontal"
          :label="__('Actions')"
          :disabled="executing || disabled"
          @click.stop
        />
      </template>
    </Dropdown>

    <Dialog
      v-model:open="dialogOpen"
      position="top"
      size="md"
      :dismissible="!executing"
      :title="commentAction ? __(commentAction.title) : ''"
    >
      <Textarea
        v-model="comment"
        :label="__('Comment')"
        :required="commentRequired"
        :rows="3"
        variant="outline"
        autofocus
      />
      <template #actions>
        <div class="flex justify-end gap-2">
          <Button :label="__('Cancel')" :disabled="executing" @click="dialogOpen = false" />
          <Button
            variant="solid"
            :label="__('Confirm')"
            :disabled="commentRequired && !comment.trim()"
            :loading="executing"
            @click="runAction(commentAction, comment.trim())"
          />
        </div>
      </template>
    </Dialog>
  </div>
</template>

<script setup>
import { computed, ref } from 'vue';
import Button from 'frappe-ui/src/components/Button/Button.vue';
import Dialog from 'frappe-ui/src/components/Dialog/Dialog.vue';
import Dropdown from 'frappe-ui/src/components/Dropdown/Dropdown.vue';
import Textarea from 'frappe-ui/src/components/Textarea/Textarea.vue';
import { toast } from 'frappe-ui/src/components/Toast/toast.ts';
import { call } from '../libs/frappe-client';
import { hasSpriteIcon, initialsOf } from '../utils/icons';
import { __ } from '../utils/utils';

/**
 * Status Flow actions of a document in a list row: the primary ones as icon buttons and the rest in
 * a menu. Both actions run on the server through nvg_base's `run_flow_action`, asking for a comment
 * first when the action allows it. Web actions are only emitted: the parent knows what their
 * `web_method` does.
 */
const props = defineProps({
  doctype: { type: String, required: true },
  /** The document; its `name` is what the actions run on. */
  row: { type: Object, required: true },
  /** Status Flow Actions, as nvg_base's `get_list_flow_actions` returns them. */
  actions: { type: Array, default: () => [] },
  /** Shows the Web actions; for parents that handle `flow-action`. */
  showWebActions: { type: Boolean, default: false },
  disabled: { type: Boolean, default: false },
});

/**
 * `flow-action({ action, row })`: a Web action was clicked, or a Both action that also has a
 * `web_method` ran. `executed({ action, row })`: an action ran on the server.
 */
const emit = defineEmits(['flow-action', 'executed']);

const executing = ref(false);
const comment = ref('');
/** The action waiting for its comment; the dialog is open while it is set. */
const commentAction = ref(null);

const commentRequired = computed(() => Boolean(commentAction.value?.required_comment));
const visibleActions = computed(() =>
  props.showWebActions
    ? props.actions
    : props.actions.filter(action => action.action_type !== 'Web')
);
const primaryActions = computed(() =>
  visibleActions.value.filter(action => action.is_primary_web_action)
);
const menuOptions = computed(() =>
  visibleActions.value
    .filter(action => !action.is_primary_web_action)
    .map(action => ({ label: __(action.title), onClick: () => onActionClick(action) }))
);

const dialogOpen = computed({
  get: () => Boolean(commentAction.value),
  set: open => {
    if (!open && !executing.value) commentAction.value = null;
  },
});

/**
 * Runs an action on the server. The desk already shows the error of a failed call; outside it, a
 * toast does.
 * @param {Object} action
 * @param {string} [text] - Comment of the action
 */
const runAction = async (action, text) => {
  executing.value = true;
  try {
    await call('nvg_base.api.flow_control.run_flow_action', {
      doctype: props.doctype,
      docname: props.row.name,
      action_title: action.title,
      comment: text || undefined,
    });
  } catch (error) {
    if (!window.frappe?.call) toast.error(__('Error'), { description: error?.message });
    return;
  } finally {
    executing.value = false;
  }
  commentAction.value = null;
  toast.success(__('Action {0} executed', [__(action.title)]));
  emit('executed', { action, row: props.row });
  if (action.web_method) emit('flow-action', { action, row: props.row });
};

/**
 * A menu left open does not close when the actions are disabled, so its options are blocked here.
 * @param {Object} action
 */
const onActionClick = action => {
  if (props.disabled || executing.value) return;
  if (action.action_type === 'Web') {
    emit('flow-action', { action, row: props.row });
  } else if (action.allow_comment) {
    comment.value = '';
    commentAction.value = action;
  } else {
    runAction(action);
  }
};
</script>
