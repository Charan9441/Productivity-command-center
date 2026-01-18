import React from 'react';
import Tilt from 'react-parallax-tilt';

/**
 * TiltCard - Premium 3D tilt effect wrapper
 * 
 * Usage:
 * <TiltCard>
 *   <p>Your content here</p>
 * </TiltCard>
 * 
 * Or with custom classes:
 * <TiltCard className="p-6">
 *   <p>Styled content</p>
 * </TiltCard>
 */
const TiltCard = ({
    children,
    className = '',
    glareEnable = true,
    glareMaxOpacity = 0.4,
    scale = 1.02,
    perspective = 1000,
    tiltMaxAngleX = 10,
    tiltMaxAngleY = 10,
    ...props
}) => {
    return (
        <Tilt
            glareEnable={glareEnable}
            glareMaxOpacity={glareMaxOpacity}
            glareColor="#8b5cf6"
            glarePosition="all"
            glareBorderRadius="16px"
            scale={scale}
            perspective={perspective}
            tiltMaxAngleX={tiltMaxAngleX}
            tiltMaxAngleY={tiltMaxAngleY}
            transitionSpeed={400}
            tiltReverse={false}
            {...props}
        >
            <div
                className={`
          bg-slate-900/50 
          backdrop-blur-md 
          border border-slate-800 
          rounded-2xl 
          ${className}
        `}
            >
                {children}
            </div>
        </Tilt>
    );
};

/**
 * TiltCardRaw - Same effect but without built-in glassmorphism
 * Use when you want full control over inner styling
 */
export const TiltCardRaw = ({
    children,
    glareEnable = true,
    glareMaxOpacity = 0.3,
    scale = 1.02,
    ...props
}) => {
    return (
        <Tilt
            glareEnable={glareEnable}
            glareMaxOpacity={glareMaxOpacity}
            glareColor="#8b5cf6"
            glarePosition="all"
            glareBorderRadius="16px"
            scale={scale}
            perspective={1000}
            tiltMaxAngleX={10}
            tiltMaxAngleY={10}
            transitionSpeed={400}
            {...props}
        >
            {children}
        </Tilt>
    );
};

export default TiltCard;
