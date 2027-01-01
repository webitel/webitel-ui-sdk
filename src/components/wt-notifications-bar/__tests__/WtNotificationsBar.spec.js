import { shallowMount } from '@vue/test-utils';
import { useToast } from 'primevue/usetoast';

import eventBus from '../../../scripts/eventBus.js';
import { TypeToSeverityMap } from '../../wt-toast/types';
import WtToast from '../../wt-toast/wt-toast.vue';
import WtNotificationsBar from '../wt-notifications-bar.vue';

vi.mock('primevue/usetoast');

describe('WtNotificationsBar', () => {
	let toastAdd;
	let toastRemove;

	beforeEach(() => {
		toastAdd = vi.fn();
		toastRemove = vi.fn();
		useToast.mockReturnValue({
			add: toastAdd,
			remove: toastRemove,
		});
	});

	const clickMessage = (
		wrapper,
		message,
		target = document.createElement('div'),
	) =>
		wrapper.findComponent(WtToast).vm.$emit('message-click', {
			originalEvent: {
				target,
			},
			message,
		});

	function mountComponent() {
		return shallowMount(WtNotificationsBar, {
			global: {
				provide: {
					$eventBus: eventBus,
				},
			},
		});
	}

	it('renders WtToast with position top-right', () => {
		const wrapper = mountComponent();
		const wtToast = wrapper.findComponent(WtToast);
		expect(wtToast.exists()).toBe(true);
		expect(wtToast.attributes('position')).toBe('top-right');
		wrapper.unmount();
	});

	it('calls toast.add with mapped severity and detail on notification event', () => {
		const wrapper = mountComponent();
		eventBus.$emit('notification', {
			type: 'error',
			text: 'Something went wrong',
		});
		expect(toastAdd).toHaveBeenCalledWith({
			severity: TypeToSeverityMap.error,
			detail: 'Something went wrong',
			life: 4000,
		});
		wrapper.unmount();
	});

	it('converts timeout from seconds to milliseconds as toast life', () => {
		const wrapper = mountComponent();
		eventBus.$emit('notification', {
			type: 'success',
			text: 'Done',
			timeout: 10,
		});
		expect(toastAdd).toHaveBeenCalledWith({
			severity: TypeToSeverityMap.success,
			detail: 'Done',
			life: 10000,
		});
		wrapper.unmount();
	});

	it('marks a notification with onClick as clickable', () => {
		const wrapper = mountComponent();
		const onClick = vi.fn();
		eventBus.$emit('notification', {
			type: 'info',
			text: 'Chat ended',
			onClick,
		});
		expect(toastAdd).toHaveBeenCalledWith({
			severity: TypeToSeverityMap.info,
			detail: 'Chat ended',
			life: 4000,
			onClick,
			styleClass: 'wt-toast-message--clickable',
		});
		wrapper.unmount();
	});

	it('runs onClick and closes the toast when the message is clicked', () => {
		const wrapper = mountComponent();
		const message = {
			id: 1,
			onClick: vi.fn(),
		};

		clickMessage(wrapper, message);

		expect(message.onClick).toHaveBeenCalledTimes(1);
		expect(toastRemove).toHaveBeenCalledWith(message);
		wrapper.unmount();
	});

	it('ignores a click on the close button', () => {
		const wrapper = mountComponent();
		const message = {
			id: 1,
			onClick: vi.fn(),
		};
		const closeButton = document.createElement('button');
		closeButton.className = 'p-toast-close-button';
		const closeIcon = document.createElement('span');
		closeButton.append(closeIcon);

		clickMessage(wrapper, message, closeIcon);

		expect(message.onClick).not.toHaveBeenCalled();
		expect(toastRemove).not.toHaveBeenCalled();
		wrapper.unmount();
	});

	it('leaves a notification without onClick open on click', () => {
		const wrapper = mountComponent();

		clickMessage(wrapper, {
			id: 1,
		});

		expect(toastRemove).not.toHaveBeenCalled();
		wrapper.unmount();
	});

	it('unregisters event bus listener on unmount', () => {
		const offSpy = vi.spyOn(eventBus, '$off');
		const wrapper = mountComponent();
		wrapper.unmount();
		expect(offSpy).toHaveBeenCalledWith('notification', expect.any(Function));
		offSpy.mockRestore();
	});
});
