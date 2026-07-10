import { Packet } from '@/shared/Packet';
import * as Protocol from '@/shared/Protocol';

export class Client {
	private socket: WebSocket | null = null;

	private sequence = 0;

	private url = '';
	private reconnectTimer: ReturnType<typeof setTimeout> | null = null;

	private robotConnected = false;

	connect(url: string) {
		this.url = url;
		this.tryConnect();
	}

	private tryConnect() {
		this.socket = new WebSocket(this.url);
		this.socket.binaryType = 'arraybuffer';

		this.socket.onopen = () => {
			console.log('[Client] Connected');
		};

		this.socket.onclose = () => {
			console.log('[Client] Disconnected');

			if (this.reconnectTimer) {
				clearTimeout(this.reconnectTimer);
			}

			this.reconnectTimer = setTimeout(() => {
				this.tryConnect();
			}, 1000);
		};

		this.socket.onmessage = event => {
			if (typeof event.data === 'string') {
				const msg = JSON.parse(event.data);
				if (msg.type === 'status') this.robotConnected = msg.status == 'R_C';
			}
		};

		this.socket.onerror = () => {
			this.socket?.close();
		};
	}

	disconnect() {
		if (this.reconnectTimer) {
			clearTimeout(this.reconnectTimer);
			this.reconnectTimer = null;
		}

		this.socket?.close();
		this.socket = null;
		this.robotConnected = false;
	}

	isConnected(): boolean {
		return this.socket?.readyState === WebSocket.OPEN;
	}

	private nextSequence(): number {
		const seq = this.sequence;
		this.sequence = (this.sequence + 1) & Protocol.MAX_SEQUENCE;
		return seq;
	}

	private send(packet: Uint8Array) {
		if (!this.isConnected()) return;
		// console.log('[Client] (WS TX)', packet);
		this.socket!.send(packet);
	}

	sendControl(flags: number, driveMode: number, throttle: number, steering: number, left: number, right: number, lf: number, rf: number, lr: number, rr: number) {
		this.send(Packet.encodeControl(flags, this.nextSequence(), driveMode, throttle, steering, left, right, lf, rf, lr, rr));
	}

	sendHeartbeat() {
		this.send(Packet.encodeHeartbeat(0, this.nextSequence()));
	}

	isRobotConnected(): boolean {
		return this.robotConnected;
	}
}
