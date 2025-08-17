'use client';

import { useState, useEffect } from 'react';
import { cn } from '@/lib/utils';
import {
	WifiIcon,
	HeartPulseIcon,
	ActivityIcon,
	SignalIcon,
	TriangleAlert,
} from 'lucide-react';
interface StatusDisplayProps {
	isConnected: boolean;
	heartbeat: boolean;
	websocket: 'connected' | 'disconnected';
	error: string;
}

export default function StatusDisplay({
	isConnected,
	heartbeat,
	websocket,
	error,
}: StatusDisplayProps) {
	const getConnectionColor = () => {
		if (!isConnected) return 'text-red-500';
		else if (isConnected) return 'text-green-400';
		return 'text-red-400';
	};

	const getWebsocketColor = () => {
		switch (websocket) {
			case 'connected':
				return 'text-green-400';
			case 'disconnected':
				return 'text-red-500';
		}
	};

	return (
		<div className="w-full bg-gray-900 rounded-lg border border-gray-800 p-3 space-y-3">
			<div className="grid grid-cols-2 gap-4">
				<div className="flex items-center gap-2">
					<WifiIcon
						className={cn(
							'h-5 w-5 transition-colors duration-300',
							getConnectionColor()
						)}
					/>
					<span className="text-sm">
						{isConnected ? `Connected` : 'Disconnected'}
					</span>
				</div>

				<div className="flex items-center gap-2">
					<HeartPulseIcon
						className={cn(
							'h-5 w-5',
							heartbeat
								? 'text-green-400 animate-pulse'
								: 'text-red-500'
						)}
					/>
					<span className="text-sm">
						Heartbeat {heartbeat ? 'ACK' : 'Lost'}
					</span>
				</div>
			</div>
			<div className="grid grid-cols-2 gap-4">
				<div className="flex items-center gap-2">
					<SignalIcon
						className={cn('h-5 w-5', getWebsocketColor())}
					/>
					<span className="text-sm">WS {websocket}</span>
				</div>
				{error && (
					<div className="flex items-center gap-2">
						<TriangleAlert className="h-5 w-5 text-red-500" />
						<span className="text-sm">{error}</span>
					</div>
				)}
			</div>
		</div>
	);
}
