import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { cn } from '../utils/helpers';
import { TiltCardRaw } from './TiltCard';

const CalculatorWidget = ({ className }) => {
    const [display, setDisplay] = useState('');
    const [error, setError] = useState(false);

    const handleClick = (value) => {
        if (error) {
            setDisplay(value);
            setError(false);
        } else {
            setDisplay((prev) => prev + value);
        }
    };

    const clearDisplay = () => {
        setDisplay('');
        setError(false);
    };

    const calculateResult = () => {
        try {
            // eslint-disable-next-line no-eval
            const result = eval(display);
            if (result === undefined || result === null || isNaN(result) || !isFinite(result)) {
                throw new Error("Invalid Calculation");
            }
            setDisplay(String(result));
        } catch (err) {
            setDisplay('Error');
            setError(true);
        }
    };

    // Button config
    const buttons = [
        { label: '7', type: 'number', onClick: () => handleClick('7') },
        { label: '8', type: 'number', onClick: () => handleClick('8') },
        { label: '9', type: 'number', onClick: () => handleClick('9') },
        { label: 'C', type: 'clear', onClick: clearDisplay },

        { label: '4', type: 'number', onClick: () => handleClick('4') },
        { label: '5', type: 'number', onClick: () => handleClick('5') },
        { label: '6', type: 'number', onClick: () => handleClick('6') },
        { label: '+', type: 'operator', onClick: () => handleClick('+') },

        { label: '1', type: 'number', onClick: () => handleClick('1') },
        { label: '2', type: 'number', onClick: () => handleClick('2') },
        { label: '3', type: 'number', onClick: () => handleClick('3') },
        { label: '-', type: 'operator', onClick: () => handleClick('-') },

        { label: '.', type: 'number', onClick: () => handleClick('.') },
        { label: '/', type: 'operator', onClick: () => handleClick('/') },
        { label: '=', type: 'equals', onClick: calculateResult },
        { label: '*', type: 'operator', onClick: () => handleClick('*') },

        { label: '0', type: 'number', onClick: () => handleClick('0'), className: 'col-span-4' },
    ];

    const getButtonStyle = (type) => {
        switch (type) {
            case 'operator':
                return 'bg-amber-600 hover:bg-amber-500 text-white';
            case 'equals':
                return 'bg-rose-600 hover:bg-rose-500 text-white';
            case 'clear':
                return 'bg-slate-500 hover:bg-slate-400 text-slate-900';
            default: // number
                return 'bg-slate-700 hover:bg-slate-600 text-white';
        }
    };

    return (
        <TiltCardRaw glareMaxOpacity={0.15} className={className}>
            <div className="h-full bg-slate-900/50 backdrop-blur-md border border-slate-800 rounded-2xl p-6 shadow-xl flex flex-col">
                {/* Display */}
                <div className="w-full h-20 bg-slate-900/80 text-white text-right text-3xl p-4 rounded-xl mb-4 font-light tracking-widest shadow-inner flex items-center justify-end overflow-hidden break-all">
                    {display || <span className="text-slate-600">0</span>}
                </div>

                {/* Keypad */}
                <div className="grid grid-cols-4 gap-3 flex-1">
                    {buttons.map((btn, index) => (
                        <motion.button
                            key={index}
                            whileHover={{ scale: 1.05 }}
                            whileTap={{ scale: 0.95 }}
                            onClick={btn.onClick}
                            className={cn(
                                "h-14 rounded-xl text-xl font-bold transition-all shadow-lg flex items-center justify-center",
                                getButtonStyle(btn.type),
                                btn.className
                            )}
                        >
                            {btn.label}
                        </motion.button>
                    ))}
                </div>
            </div>
        </TiltCardRaw>
    );
};

export default CalculatorWidget;
