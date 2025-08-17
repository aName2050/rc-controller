import { useEffect, useState } from 'react';

interface UseConnectionMonitorOptions {
	pingUrl: string;
	intervalMs: number;
	timeoutMs: number;
}

export const useConnectionMonitor = ({
	pingUrl,
	intervalMs,
	timeoutMs,
}: UseConnectionMonitorOptions) => {
	const [isConnected, setIsConnected] = useState(false);

	useEffect(() => {
		let isMounted = true;

		const pingPico = async () => {
			const controller = new AbortController();
			const timeout = setTimeout(() => controller.abort(), timeoutMs);

			try {
				const res = await fetch(pingUrl, {
					method: 'GET',
					signal: controller.signal,
				});
				clearTimeout(timeout);

				if (!res.ok) throw new Error('Bad response from Pico W');
				if (isMounted) setIsConnected(true);
			} catch (e) {
				if (isMounted) setIsConnected(false);
			}
		};

		const interval = setInterval(pingPico, intervalMs);
		pingPico();

		return () => {
			clearInterval(interval);
			isMounted = false;
		};
	}, [pingUrl, intervalMs, timeoutMs]);

	return isConnected;
};
