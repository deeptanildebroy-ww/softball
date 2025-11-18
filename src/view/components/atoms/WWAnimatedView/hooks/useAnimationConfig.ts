// hooks/useAnimationConfig.ts
import { useMemo } from 'react';
import { WWAnimationType } from '../types/animation.types';
import { getAnimationConfig, getOppositeAnimation } from '../utils/animation.utils';

/**
 * Custom hook to resolve animation configurations
 */
export const useAnimationConfig = (
    type: WWAnimationType,
    exitType?: WWAnimationType,
    useOppositeExit: boolean = true
) => {
    const entranceConfig = useMemo(() => {
        return getAnimationConfig(type);
    }, [type]);

    const resolvedExitType = useMemo(() => {
        if (exitType) {
            return exitType;
        }
        if (useOppositeExit) {
            return getOppositeAnimation(type);
        }
        return 'fadeOut' as WWAnimationType;
    }, [exitType, useOppositeExit, type]);

    const exitConfig = useMemo(() => {
        return getAnimationConfig(resolvedExitType);
    }, [resolvedExitType]);

    return {
        entranceConfig,
        exitConfig,
        resolvedExitType,
    };
};