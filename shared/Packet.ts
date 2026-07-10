import * as Protocol from './Protocol';

export class Packet {
	static readonly HEADER_SIZE = 5;

	// Header

	static encodeHeader(packetType: number, flags: number, sequence: number): Uint8Array {
		const packet = new Uint8Array(Packet.HEADER_SIZE);
		const view = new DataView(packet.buffer);

		view.setUint8(0, Protocol.PROTOCOL_VERSION);
		view.setUint8(1, packetType);
		view.setUint8(2, flags);
		view.setUint16(3, sequence);

		return packet;
	}

	static decodeHeader(packet: Uint8Array) {
		const view = new DataView(packet.buffer);

		return {
			version: view.getUint8(0),
			type: view.getUint8(1),
			flags: view.getUint8(2),
			sequence: view.getUint16(3),
		};
	}

	// Control

	static encodeControl(flags: number, sequence: number, driveMode: number, throttle: number, steering: number, left: number, right: number, lf: number, rf: number, lr: number, rr: number): Uint8Array {
		const packet = new Uint8Array(14);
		const view = new DataView(packet.buffer);

		view.setUint8(0, Protocol.PROTOCOL_VERSION);
		view.setUint8(1, Protocol.PACKET_CONTROL);
		view.setUint8(2, flags);
		view.setUint16(3, sequence);

		view.setUint8(5, driveMode);

		view.setInt8(6, throttle);
		view.setInt8(7, steering);

		view.setInt8(8, left);
		view.setInt8(9, right);

		view.setInt8(10, lf);
		view.setInt8(11, rf);
		view.setInt8(12, lr);
		view.setInt8(13, rr);

		return packet;
	}

	// Heartbeat

	static encodeHeartbeat(flags: number, sequence: number): Uint8Array {
		return Packet.encodeHeader(Protocol.PACKET_HEARTBEAT, flags, sequence);
	}

	// Discovery

	static encodeDiscoveryRequest(flags: number, sequence: number): Uint8Array {
		return Packet.encodeHeader(Protocol.PACKET_DISCOVER_REQUEST, flags, sequence);
	}

	static decodeDiscoveryReply(packet: Uint8Array) {
		const view = new DataView(packet.buffer);

		const port = view.getUint16(5);
		const nameLength = view.getUint8(7);

		const decoder = new TextDecoder();

		const name = decoder.decode(packet.slice(8, 8 + nameLength));

		return {
			version: view.getUint8(0),
			type: view.getUint8(1),
			flags: view.getUint8(2),
			sequence: view.getUint16(3),
			port,
			name,
		};
	}

	static decodeTelemetry(data: Uint8Array) {
		const view = new DataView(data.buffer, data.byteOffset, data.byteLength);

		return {
			version: view.getUint8(0),
			type: view.getUint8(1),
			flags: view.getUint8(2),
			sequence: view.getUint16(3),

			enabled: view.getUint8(5) !== 0,
		};
	}
}
