'use client';

import { useState } from 'react';
import { cn } from '@/lib/utils';

interface ControlButtonProps {
	label: string;
	onClick: () => void;
	colorClass: string;
	isEmergency?: boolean;
	isEngaged?: boolean;
}

export default function ControlButton({
	label,
	onClick,
	colorClass,
	isEmergency = false,
	isEngaged = false,
}: ControlButtonProps) {
	const [isPressed, setIsPressed] = useState(false);

	const handlePress = () => {
		if (isEngaged) return; // Prevent interaction when E-STOP is engaged

		setIsPressed(true);
		onClick();

		// Haptic feedback if available
		if ('vibrate' in navigator) {
			navigator.vibrate(isEmergency ? 200 : 50);
		}

		// Release after short delay for visual feedback
		setTimeout(() => {
			setIsPressed(false);
		}, 150);
	};

	return (
		<button
			className={cn(
				'relative w-full py-4 rounded-lg text-white font-bold',
				'border border-gray-700 shadow-lg transform transition-all duration-150',
				'bg-gradient-to-r',
				colorClass,
				isPressed ? 'scale-95 brightness-110' : 'scale-100',
				isEmergency ? 'ring-2 ring-red-500 ring-opacity-70' : '',
				isEngaged ? 'ring-4 ring-red-500 ring-opacity-100' : ''
			)}
			onClick={handlePress}
			disabled={isEngaged}
		>
			<div className="relative z-10">{label}</div>

			{/* Button glow effect */}
			<div
				className={cn(
					'absolute inset-0 rounded-lg opacity-30',
					'bg-[radial-gradient(ellipse_at_center,_var(--tw-gradient-stops))]',
					'from-white/30 to-transparent',
					isPressed ? 'opacity-50' : 'opacity-30'
				)}
			></div>

			{/* Pulsing effect for E-STOP */}
			{(isEmergency || isEngaged) && (
				<div className="absolute inset-0 rounded-lg animate-pulse bg-red-500/20"></div>
			)}
		</button>
	);
}
