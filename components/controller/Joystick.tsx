'use client';

import { useState, useRef, useEffect } from 'react';
import { cn } from '@/lib/utils';

interface JoystickProps {
	onMove: (x: number, y: number) => void;
	onRelease: () => void;
}

export default function Joystick({ onMove, onRelease }: JoystickProps) {
	const joystickRef = useRef<HTMLDivElement>(null);
	const [position, setPosition] = useState({ x: 0, y: 0 });
	const [isDragging, setIsDragging] = useState(false);

	const getRelativePosition = (clientX: number, clientY: number) => {
		const rect = joystickRef.current!.getBoundingClientRect();
		if (!rect) return { x: 0, y: 0 };

		const x = clientX - rect.left - rect.width / 2;
		const y = clientY - rect.top - rect.height / 2;
		const max = rect.width / 2;

		const limitedX = Math.max(-max, Math.min(max, x));
		const limitedY = Math.max(-max, Math.min(max, y));

		return {
			x: limitedX,
			y: limitedY,
			normX: limitedX / max,
			normY: -limitedY / max,
		};
	};

	const handleTouchMove = (e: React.TouchEvent) => {
		const touch = e.touches[0];
		const rect = joystickRef.current!.getBoundingClientRect();
		if (!rect) return;

		const x = touch.clientX - rect.left - rect.width / 2;
		const y = touch.clientY - rect.top - rect.height / 2;
		const max = rect.width / 2;

		const limitedX = Math.max(-max, Math.min(max, x));
		const limitedY = Math.max(-max, Math.min(max, y));

		setPosition({ x: limitedX, y: limitedY });
		onMove(limitedX / max, -limitedY / max);
	};

	const handleTouchEnd = () => {
		setPosition({ x: 0, y: 0 });
		onRelease();
	};

	const handleMouseDown = (e: React.MouseEvent) => {
		setIsDragging(true);
		handleMouseMove(e);
	};

	const handleMouseMove = (e: React.MouseEvent) => {
		if (!isDragging) return;
		const { x, y, normX, normY } = getRelativePosition(
			e.clientX,
			e.clientY
		);

		setPosition({ x, y });
		onMove(normX!, normY!);
	};

	const handleMouseUp = () => {
		setIsDragging(false);
		setPosition({ x: 0, y: 0 });
		onRelease();
	};

	return (
		<div className="relative">
			<div
				ref={joystickRef}
				className="relative w-40 h-40 bg-gray-300 rounded-full touch-none mt-10"
				onTouchMove={handleTouchMove}
				onTouchEnd={handleTouchEnd}
				onTouchCancel={handleTouchEnd}
				onMouseDown={handleMouseDown}
				onMouseMove={handleMouseMove}
				onMouseUp={handleMouseUp}
				onMouseLeave={handleMouseUp}
			>
				<div className="absolute w-full h-full rounded-full overflow-hidden">
					<div className="absolute left-1/2 top-0 bottom-0 w-px bg-gray-700 transform -translate-x-1/2"></div>
					<div className="absolute top-1/2 left-0 right-0 h-px bg-gray-700 transform -translate-y-1/2"></div>
					<div className="absolute w-20 h-20 rounded-full left-1/2 top-1/2 transform -translate-x-1/2 -translate-y-1/2 border border-gray-700"></div>
				</div>

				<div
					className="absolute w-16 h-16 bg-red-700 rounded-full"
					style={{
						transform: `translate(${position.x + 80 - 32}px, ${
							position.y + 80 - 32
						}px)`,
					}}
				></div>
			</div>
		</div>
	);
}
