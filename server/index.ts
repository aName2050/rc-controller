import { Bridge } from './bridge';
import { WSServer } from './ws';

const bridge = new Bridge();
const ws = new WSServer();

bridge.start();

bridge.on('connected', () => {
	ws.broadcastStatus('R_C');
});

bridge.on('disconnect', () => {
	ws.broadcastStatus('D_C');
});

bridge.on('telemetry', (packet: any) => {
	ws.broadcast(packet);
});

ws.on('message', packet => {
	bridge.send(packet);
});

ws.on('disconnect', () => {
	// Browser disconnected.
	// Controller will stop sending heartbeats,
	// so the robot watchdog will expire automatically.
});

console.log('[Server] Ready.');
