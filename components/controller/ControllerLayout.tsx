'use client';

import { useState } from 'react';
import { useController } from '@/hooks/useController';
import Joystick from './Joystick';
import Slider from './Slider';
import ControlButton from './ControlButton';
import StatusDisplay from './StatusDisplay';

export default function ControllerLayout() {
	const [leftSpeed, setLeftSpeed] = useState(0);
	const [rightSpeed, setRightSpeed] = useState(0);
	const [joystickPos, setJoystickPos] = useState({ x: 0, y: 0 });
	const [isEstopEngaged, setIsEstopEngaged] = useState(false);

	const controller = useController();

	const handleMotorChange = (side: 'left' | 'right', value: number) => {
		if (side == 'left') {
			setLeftSpeed(value);
		} else if (side == 'right') {
			setRightSpeed(value);
		}

		// controller.setTank(leftSpeed, rightSpeed);
	};

	const handleBrake = () => {
		setLeftSpeed(0);
		setRightSpeed(0);
		setJoystickPos({ x: 0, y: 0 });

		controller.brake();
	};

	const handleEmergencyStop = () => {
		if (isEstopEngaged) return;

		controller.brake();
		controller.estop();

		setIsEstopEngaged(true);
	};

	return (
		<div className="w-full max-w-md mx-auto p-4 flex flex-col items-center gap-6 min-h-screen bg-gradient-to-b from-gray-900 to-black overflow-hidden touch-none">
			<header className="w-full text-center py-4">
				<h1 className="text-2xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-blue-500 to-cyan-400">RC Car Controller</h1>
			</header>

			<StatusDisplay bridgeConnected={controller.isConnected} robotConnected={controller.isRobotConnected} heartbeat={controller.isConnected} enabled={controller.isEnabledUI} error="" />
			<div className="w-full flex justify-center mb-6 space-x-10">
				{/* <div className="flex flex-col items-center">
					<span className="text-sm text-cyan-400 mb-2 text-center">L</span>
					<Slider value={leftSpeed} onChange={(v: number) => handleMotorChange('left', v)} min={-1} max={1} colorClass="from-green-500 to-blue-500" />
				</div> */}
				<Joystick
					onMove={(x, y) => {
						controller.setArcade(x, y);

						const clamp = (val: number, min: number, max: number) => Math.max(min, Math.min(max, val));

						setLeftSpeed(Math.round(clamp(y + x, -1, 1) * 100) / 100);
						setRightSpeed(-Math.round(clamp(y - x, -1, 1) * 100) / 100);
					}}
					onRelease={handleBrake}
				/>
				{/* <div className="flex flex-col items-center">
					<span className="text-sm text-cyan-400 mb-2 text-center">R</span>
					<Slider value={rightSpeed} onChange={(v: number) => handleMotorChange('right', v)} min={-1} max={1} colorClass="from-green-500 to-blue-500" />
				</div> */}
			</div>

			<div className="w-full grid grid-cols-2 gap-4 mt-0 mb-8">
				<ControlButton
					label={controller.isEnabledUI ? 'DISABLE' : 'ENABLE'}
					onClick={() => {
						if (controller.isEnabledUI) {
							controller.disable();
						} else {
							controller.enable();
						}
					}}
					colorClass={controller.isEnabledUI ? 'from-yellow-500 to-orange-500' : 'from-green-600 to-green-500'}
					isEngaged={isEstopEngaged || !controller.isConnected || !controller.isRobotConnected}
				/>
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
