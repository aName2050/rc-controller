import { WebSocketServer, WebSocket } from 'ws';
import { EventEmitter } from 'node:events';

export class WSServer extends EventEmitter {
	private wss: WebSocketServer;

	constructor(port: number = 5801) {
		super();

		this.wss = new WebSocketServer({ port });

		this.wss.on('connection', ws => {
			console.log('[WS] Client connected.');

			ws.on('message', data => {
				// console.log('[WS] Received', Buffer.from(data as Buffer).toString('hex'));
				this.emit('message', new Uint8Array(data as Buffer));
			});

			ws.on('close', () => {
				console.log('[WS] Client disconnected.');
				this.emit('disconnect');
			});
		});

		console.log(`[WS] Listening on :${port}`);
	}

	broadcast(data: Uint8Array) {
		this.wss.clients.forEach(client => {
			if (client.readyState === WebSocket.OPEN) {
				client.send(data);
			}
		});
	}

	broadcastStatus(status: string) {
		this.wss.clients.forEach(client => {
			if (client.readyState === WebSocket.OPEN) {
				client.send(
					JSON.stringify({
						type: 'status',
						status,
					})
				);
			}
		});
	}
}
