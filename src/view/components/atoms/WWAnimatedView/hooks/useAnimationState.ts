// hooks/useAnimationState.ts
import { useRef, useState } from 'react';

export interface AnimationState {
    isAnimating: boolean;
    currentType: 'entrance' | 'exit';
    isCompleted: boolean;
}

/**
 * Custom hook to manage animation state
 */
export const useAnimationState = () => {
    const [state, setState] = useState<AnimationState>({
        isAnimating: false,
        currentType: 'entrance',
        isCompleted: false,
    });

    const setAnimating = (isAnimating: boolean) => {
        setState(prev => ({ ...prev, isAnimating }));
    };

    const setCurrentType = (currentType: 'entrance' | 'exit') => {
        setState(prev => ({ ...prev, currentType }));
    };

    const setCompleted = (isCompleted: boolean) => {
        setState(prev => ({ ...prev, isCompleted }));
    };

    const reset = () => {
        setState({
            isAnimating: false,
            currentType: 'entrance',
            isCompleted: false,
        });
    };

    return {
        ...state,
        setAnimating,
        setCurrentType,
        setCompleted,
        reset,
    };
};