'use client';

import { useEffect, useRef, useState } from 'react';
import Joystick from './Joystick';
import Slider from './Slider';
import ControlButton from './ControlButton';
import StatusDisplay from './StatusDisplay';
import { useConnectionMonitor } from '@/hooks/useConnectionMonitor';

export default function ControllerLayout() {
	const [leftSpeed, setLeftSpeed] = useState(0);
	const [rightSpeed, setRightSpeed] = useState(0);
	const [joystickPos, setJoystickPos] = useState({ x: 0, y: 0 });
	const [isEstopEngaged, setIsEstopEngaged] = useState(false);
	const [connectionStatus, setConnectionStatus] = useState({
		heartbeat: false,
		websocket: 'disconnected',
		error: '',
	});

	const ip = '192.168.4.1:5000';

	const isConnected = useConnectionMonitor({
		pingUrl: `http://${ip}/heartbeat`,
		intervalMs: 5000,
		timeoutMs: 4000,
	});

	const ws = useRef<WebSocket | null>(null);

	useEffect(() => {
		ws.current = new WebSocket(`ws://${ip}/setAllMotorSpeed/ws`);
		ws.current.onopen = () => {
			setConnectionStatus({
				...connectionStatus,
				websocket: 'connected',
			});
		};
		ws.current.onclose = () =>
			setConnectionStatus({
				...connectionStatus,
				websocket: 'disconnected',
			});

		ws.current.onmessage = e => {
			if (isEstopEngaged) return;
			const data = JSON.parse(e.data);

			if (data.t == 'error') {
				setConnectionStatus({
					...connectionStatus,
					error: data.m,
				});
			} else if (data.t == 'msg') {
				if (data.m == 'E-STOP') {
					setIsEstopEngaged(true);
					console.warn('E-STOP ENGAGED');
				}
			} else if (data.t == 'ack') {
				setLeftSpeed(data.l);
				setRightSpeed(data.r);
			}
		};

		ws.current.onerror = e => console.error('WS Error:', e);

		return () => ws.current?.close();
	}, []);

	const handleMotorChange = (side: 'left' | 'right', value: number) => {
		if (side === 'left') {
			setLeftSpeed(value);
		} else {
			setRightSpeed(value);
		}

		sendMotorData(leftSpeed, rightSpeed);
	};

	const handleBrake = () => {
		setLeftSpeed(0);
		setRightSpeed(0);
		setJoystickPos({ x: 0, y: 0 });
		sendMotorData(0, 0);
	};

	const handleEmergencyStop = () => {
		if (isEstopEngaged || !isConnected) return;
		fetch(`http://${ip}/estop`, {
			method: 'GET',
			mode: 'no-cors',
		}).catch(err => console.error(err));
		handleBrake();
		setIsEstopEngaged(true);
	};

	const sendMotorData = (left: number, right: number) => {
		if (!ws.current || ws.current.readyState !== WebSocket.OPEN || isEstopEngaged) return;

		ws.current?.send(
			JSON.stringify({
				t: 'motorUpdate',
				l: left,
				r: right,
			})
		);
	};

	return (
		<div className="w-full max-w-md mx-auto p-4 flex flex-col items-center gap-6 min-h-screen bg-gradient-to-b from-gray-900 to-black overflow-hidden touch-none">
			<header className="w-full text-center py-4">
				<h1 className="text-2xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-blue-500 to-cyan-400">RC Car Controller</h1>
			</header>

			<StatusDisplay isConnected={isConnected && connectionStatus.websocket === 'connected'} heartbeat={isConnected} websocket={connectionStatus.websocket as 'connected' | 'disconnected'} error={connectionStatus.error} />

			<div className="w-full flex justify-center mb-6 space-x-10">
				<div className="flex flex-col items-center">
					<span className="text-sm text-cyan-400 mb-2 text-center">L</span>
					<Slider value={leftSpeed} onChange={(v: number) => handleMotorChange('left', v)} min={-1} max={1} colorClass="from-green-500 to-blue-500" />
				</div>
				<Joystick
					onMove={(x, y) => {
						const clamp = (val: number, min: number, max: number) => Math.max(min, Math.min(max, val));
						const left = Math.round(clamp(y + x, -1, 1) * 100) / 100;
						const right = -Math.round(clamp(y - x, -1, 1) * 100) / 100;
						setLeftSpeed(left);
						setRightSpeed(right);
						sendMotorData(left, right);
					}}
					onRelease={handleBrake}
				/>
				<div className="flex flex-col items-center">
					<span className="text-sm text-cyan-400 mb-2 text-center">R</span>
					<Slider value={rightSpeed} onChange={(v: number) => handleMotorChange('right', v)} min={-1} max={1} colorClass="from-green-500 to-blue-500" />
				</div>
			</div>

			<div className="w-full grid grid-cols-2 gap-4 mt-0 mb-8">
				<ControlButton label="BRAKE" onClick={handleBrake} colorClass="from-yellow-500 to-orange-500" />
				<ControlButton
					label={isEstopEngaged ? 'E-STOP ENGAGED' : 'E-STOP'}
					onClick={handleEmergencyStop}
					colorClass={isEstopEngaged ? 'from-gray-100 to-gray-200 text-red-600' : 'from-red-700 to-red-500'}
					isEmergency
					isEngaged={isEstopEngaged}
				/>
			</div>
		</div>
	);
}
