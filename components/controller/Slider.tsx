'use client';

import { useEffect, useRef } from 'react';
import { cn } from '@/lib/utils';

interface SliderProps {
	value: number;
	onChange: (value: number) => void;
	min: number;
	max: number;
	colorClass?: string;
}

export default function Slider({
	value,
	onChange,
	min,
	max,
	colorClass = 'from-blue-500 to-cyan-400',
}: SliderProps) {
	const sliderRef = useRef<HTMLDivElement>(null);

	// Convert value to percentage for display
	const percentage = ((value - min) / (max - min)) * 100;
	const centerPoint = ((0 - min) / (max - min)) * 100;

	return (
		<div className="flex flex-col items-center">
			<div
				ref={sliderRef}
				className="relative h-48 w-12 rounded-full bg-gray-800 border border-gray-700 overflow-hidden"
			>
				{/* Center line */}
				<div
					className="absolute left-0 right-0 h-px bg-gray-600"
					style={{ top: `${100 - centerPoint}%` }}
				></div>

				{/* Value fill */}
				<div
					className={cn(
						'absolute bottom-0 left-0 right-0 bg-gradient-to-t transition-transform duration-75',
						colorClass
					)}
					style={{ height: `${percentage}%` }}
				>
					<div className="w-full h-full opacity-30 bg-[radial-gradient(ellipse_at_center,_var(--tw-gradient-stops))] from-white/20 to-transparent"></div>
				</div>

				{/* Tick marks */}
				<div className="absolute inset-0 flex flex-col justify-between py-2">
					{[...Array(5)].map((_, i) => (
						<div key={i} className="w-full h-px bg-gray-700"></div>
					))}
				</div>

				{/* Current value indicator */}
				<div
					className="absolute left-0 right-0 h-1.5 bg-white rounded-full shadow-[0_0_5px_rgba(255,255,255,0.8)] transition-transform duration-75"
					style={{ bottom: `calc(${percentage}% - 3px)` }}
				></div>
			</div>

			{/* Display value */}
			<div className="mt-2 text-sm font-mono bg-gray-800 px-2 py-1 rounded-md border border-gray-700 w-[8ch] text-center">
				<span
					className={`whitespace-pre ${
						value > 0
							? 'text-green-400'
							: value < 0
							? 'text-red-400'
							: 'text-white'
					}`}
				>
					{value.toFixed(2)}
				</span>
			</div>
		</div>
	);
}
