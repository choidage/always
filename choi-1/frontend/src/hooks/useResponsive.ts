import { useState, useEffect } from 'react';

// Tailwind CSS breakpoints
const BREAKPOINTS = {
    sm: 640,
    md: 768,
    lg: 1024,
    xl: 1280,
    '2xl': 1536,
};

interface ResponsiveState {
    width: number;
    height: number;
    isMobile: boolean;      // < 640px
    isTablet: boolean;      // 640px - 1023px
    isDesktop: boolean;     // >= 1024px
    isLargeDesktop: boolean; // >= 1280px
    breakpoint: 'xs' | 'sm' | 'md' | 'lg' | 'xl' | '2xl';
}

export function useResponsive(): ResponsiveState {
    const [state, setState] = useState<ResponsiveState>(() => {
        // SSR safe default
        if (typeof window === 'undefined') {
            return {
                width: 375,
                height: 667,
                isMobile: true,
                isTablet: false,
                isDesktop: false,
                isLargeDesktop: false,
                breakpoint: 'xs',
            };
        }

        return getResponsiveState(window.innerWidth, window.innerHeight);
    });

    useEffect(() => {
        const handleResize = () => {
            setState(getResponsiveState(window.innerWidth, window.innerHeight));
        };

        // Initial call
        handleResize();

        window.addEventListener('resize', handleResize);
        return () => window.removeEventListener('resize', handleResize);
    }, []);

    return state;
}

function getResponsiveState(width: number, height: number): ResponsiveState {
    let breakpoint: ResponsiveState['breakpoint'] = 'xs';

    if (width >= BREAKPOINTS['2xl']) {
        breakpoint = '2xl';
    } else if (width >= BREAKPOINTS.xl) {
        breakpoint = 'xl';
    } else if (width >= BREAKPOINTS.lg) {
        breakpoint = 'lg';
    } else if (width >= BREAKPOINTS.md) {
        breakpoint = 'md';
    } else if (width >= BREAKPOINTS.sm) {
        breakpoint = 'sm';
    }

    return {
        width,
        height,
        isMobile: width < BREAKPOINTS.sm,
        isTablet: width >= BREAKPOINTS.sm && width < BREAKPOINTS.lg,
        isDesktop: width >= BREAKPOINTS.lg,
        isLargeDesktop: width >= BREAKPOINTS.xl,
        breakpoint,
    };
}

export default useResponsive;
