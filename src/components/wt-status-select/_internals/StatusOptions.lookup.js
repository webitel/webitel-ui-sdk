import AgentStatus from '../../../enums/AgentStatus/AgentStatus.enum.js';

export default [
	{
		locale: 'webitelUI.statusSelect.online',
		color: 'success',
		value: AgentStatus.ONLINE,
	},
	{
		locale: 'webitelUI.statusSelect.pause',
		color: 'warning',
		value: AgentStatus.PAUSE,
	},
	{
		locale: 'webitelUI.statusSelect.offline',
		color: 'secondary',
		value: AgentStatus.OFFLINE,
	},
	{
		locale: 'webitelUI.statusSelect.breakOut',
		color: 'error',
		value: AgentStatus.BREAK_OUT,
	},
];
