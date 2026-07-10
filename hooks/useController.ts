import { useEffect, useRef, useState } from 'react';

import { Client } from '@/controller/Client';
import * as Protocol from '@/shared/Protocol';

export function useController() {
	const client = useRef<Client | null>(null);

	const [isConnected, setIsConnected] = useState(false);
	const estopped = useRef(false);
	const enabled = useRef(false);
	const [isEnabledUI, setIsEnabledUI] = useState(false);
	const [isRobotConnected, setIsRobotConnected] = useState(false);

	const driveMode = useRef(Protocol.DriveMode.ARCADE);

	const throttle = useRef(0);
	const steering = useRef(0);

	const left = useRef(0);
	const right = useRef(0);

	useEffect(() => {
		client.current = new Client();
		client.current.connect(`ws://${window.location.hostname}:5801`);

		const connectionLoop = setInterval(() => {
			const connected = client.current?.isConnected() ?? false;
			const robotConnected = (client.current?.isRobotConnected() ?? false) && connected;

			setIsConnected(connected);
			setIsRobotConnected(robotConnected);

			if (!connected) disable();
		}, 100);

		const controlLoop = setInterval(() => {
			if (!client.current?.isConnected()) return;

			let flags = 0;

			if (enabled.current) flags |= Protocol.ROBOT_ENABLED;
			if (estopped.current) flags |= Protocol.ROBOT_ESTOP;

			client.current.sendControl(flags, driveMode.current, throttle.current, steering.current, left.current, right.current, 0, 0, 0, 0);
		}, Protocol.CONTROL_PERIOD_MS);

		const heartbeatLoop = setInterval(() => {
			if (!client.current?.isConnected() || estopped.current) return;

			client.current.sendHeartbeat();
		}, Protocol.HEARTBEAT_PERIOD_MS);

		return () => {
			clearInterval(connectionLoop);
			clearInterval(controlLoop);
			clearInterval(heartbeatLoop);

			client.current?.disconnect();
		};
	}, []);

	function setArcade(x: number, y: number) {
		driveMode.current = Protocol.DriveMode.ARCADE;

		throttle.current = Math.round(y * 100);
		steering.current = Math.round(x * 100);
	}

	function setTank(leftSpeed: number, rightSpeed: number) {
		driveMode.current = Protocol.DriveMode.TANK;

		left.current = Math.round(leftSpeed * 100);
		right.current = Math.round(rightSpeed * 100);
	}

	function brake() {
		throttle.current = 0;
		steering.current = 0;

		left.current = 0;
		right.current = 0;
	}

	function estop() {
		brake();
		estopped.current = true;
	}

	function enable() {
		enabled.current = true;
		setIsEnabledUI(true);
	}

	function disable() {
		enabled.current = false;
		setIsEnabledUI(false);
		brake();
	}

	return {
		setArcade,
		setTank,
		brake,
		enable,
		disable,
		estop,
		isConnected,
		enabled,
		estopped,
		isEnabledUI,
		isRobotConnected,
	};
}
