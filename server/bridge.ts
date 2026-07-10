import dgram from 'node:dgram';
import { EventEmitter } from 'node:events';

import { Packet } from '../shared/Packet';
import * as Protocol from '../shared/Protocol';

export class Bridge extends EventEmitter {
	private socket = dgram.createSocket('udp4');

	private robotIP: string | null = null;
	private robotPort: number | null = null;

	private sequence = 0;

	private lastRobotSeen = 0;
	private robotConnected = false;

	constructor() {
		super();

		this.socket.on('message', (msg, rinfo) => {
			this.handlePacket(new Uint8Array(msg), rinfo.address, rinfo.port);
		});

		this.socket.on('error', err => {
			console.error('[Bridge]', err);
		});
	}

	start() {
		this.socket.bind(() => {
			this.socket.setBroadcast(true);
		});

		setInterval(() => {
			if (!this.robotConnected) {
				this.discover();
			}
		}, 1000);

		setInterval(() => {
			if (this.robotConnected && Date.now() - this.lastRobotSeen > 1000) {
				this.robotConnected = false;
				this.robotIP = null;
				this.robotPort = null;

				console.log('[Bridge] Robot disconnected');
				this.emit('disconnect');
			}
		}, 100);

		console.log('[Bridge] Started');
	}

	stop() {
		this.socket.close();
	}

	discover() {
		console.log('[Bridge] Discovering...');

		const packet = Packet.encodeDiscoveryRequest(0, this.nextSequence());

		this.socket.send(packet, Protocol.UDP_PORT, '255.255.255.255');
		// this.socket.send(packet, Protocol.UDP_PORT, '192.168.4.1');
	}

	send(packet: Uint8Array) {
		if (!this.robotIP || !this.robotPort) return;

		// console.log('[UDP]', packet);

		this.socket.send(packet, this.robotPort, this.robotIP);
	}

	private handlePacket(packet: Uint8Array, ip: string, port: number) {
		const header = Packet.decodeHeader(packet);

		switch (header.type) {
			case Protocol.PACKET_DISCOVER_REPLY: {
				const reply = Packet.decodeDiscoveryReply(packet);

				this.robotIP = ip;
				this.robotPort = reply.port;

				this.lastRobotSeen = Date.now();

				if (!this.robotConnected) {
					this.robotConnected = true;
					console.log('[Bridge] Robot connected');
					this.emit('connected', reply);
				}

				console.log(`[Bridge] Found ${reply.name} @ ${ip}:${reply.port}`);
				break;
			}

			case Protocol.PACKET_TELEMETRY: {
				console.log('[Bridge] Telemetry');
				this.lastRobotSeen = Date.now();
				this.emit('telemetry', packet);
				break;
			}

			case Protocol.PACKET_HEARTBEAT: {
				this.lastRobotSeen = Date.now();
				break;
			}
		}
	}

	private nextSequence(): number {
		const seq = this.sequence;

		this.sequence = (this.sequence + 1) & Protocol.MAX_SEQUENCE;

		return seq;
	}
}
