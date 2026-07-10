'use client';

import { cn } from '@/lib/utils';
import { WifiIcon, HeartPulseIcon, ActivityIcon, SignalIcon, TriangleAlert } from 'lucide-react';

interface StatusDisplayProps {
	bridgeConnected: boolean;
	robotConnected: boolean;
	heartbeat: boolean;
	enabled: boolean;
	error?: string;
}

export default function StatusDisplay({ bridgeConnected, robotConnected, heartbeat, enabled, error }: StatusDisplayProps) {
	return (
		<div className="w-full bg-gray-900 rounded-lg border border-gray-800 p-3 space-y-3">
			<div className="grid grid-cols-2 gap-4">
				<div className="flex items-center gap-2">
					<SignalIcon className={cn('h-5 w-5 transition-colors duration-300', bridgeConnected ? 'text-green-400' : 'text-red-500')} />
					<span className="text-sm">Bridge {bridgeConnected ? 'Connected' : 'Disconnected'}</span>
				</div>

				<div className="flex items-center gap-2">
					<WifiIcon className={cn('h-5 w-5 transition-colors duration-300', robotConnected ? 'text-green-400' : 'text-red-500')} />
					<span className="text-sm">Robot {robotConnected ? 'Online' : 'Offline'}</span>
				</div>
			</div>

			<div className="grid grid-cols-2 gap-4">
				<div className="flex items-center gap-2">
					<HeartPulseIcon className={cn('h-5 w-5 transition-colors duration-300', heartbeat ? 'text-green-400 animate-pulse' : 'text-red-500')} />
					<span className="text-sm">Heartbeat {heartbeat ? 'OK' : 'Lost'}</span>
				</div>

				<div className="flex items-center gap-2">
					<ActivityIcon className={cn('h-5 w-5 transition-colors duration-300', !enabled ? 'text-red-500' : 'text-green-400')} />
					<span className="text-sm">{enabled ? 'Enabled' : 'Disabled'}</span>
				</div>
			</div>

			{error && (
				<div className="flex items-center gap-2">
					<TriangleAlert className="h-5 w-5 text-red-500" />
					<span className="text-sm">{error}</span>
				</div>
			)}
		</div>
	);
}
