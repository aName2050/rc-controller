export const PROTOCOL_VERSION = 1;
export const MAX_SEQUENCE = 0xffff;
export const ROBOT_NAME = 'REDLINE';
export const UDP_PORT = 5800;
export const MAX_PACKET_SIZE = 1024;
// Packet Types
export const PACKET_CONTROL = 0x01;
export const PACKET_TELEMETRY = 0x02;
export const PACKET_PING = 0x03;
export const PACKET_HEARTBEAT = 0x04;
export const PACKET_DISCOVER_REQUEST = 0x05;
export const PACKET_DISCOVER_REPLY = 0x06;
// Connection
export const WATCHDOG_TIMEOUT_MS = 250;
export const HEARTBEAT_PERIOD_MS = 100;
export const CONTROL_PERIOD_MS = 20;
export const TELEMETRY_PERIOD_MS = 50;
export enum DriveMode {
	ARCADE = 0,
	TANK = 1,
	INDEPENDENT = 2,
}
// Flags
export const ROBOT_DISABLED = 0x00;
export const ROBOT_ENABLED = 0x01;
export const ROBOT_ESTOP = 0x02;
