/**
 * Calendar utility functions
 * Shared across DayCalendar, WeekCalendar, RoutineView, NotificationPanel, CalendarHomeScreen
 */

/**
 * Get category color class for Tailwind CSS
 * @param category - Category name (공부, 업무, 약속, 생활, 건강, 구글, 기타)
 * @returns Tailwind class string for background and text color
 */
export const getCategoryColor = (category: string): string => {
    const colors: { [key: string]: string } = {
        공부: "bg-[#0EA5E9] text-white",
        업무: "bg-[#A855F7] text-white",
        약속: "bg-[#EC4899] text-white",
        생활: "bg-[#10B981] text-white",
        건강: "bg-[#FF9B82] text-white",
        구글: "bg-[#00085c] text-white",
        기타: "bg-[#F59E0B] text-white",
    };
    return colors[category] || colors["기타"];
};

/**
 * Get category color (hex) for inline styles
 * @param category - Category name
 * @returns Hex color string
 */
export const getCategoryColorHex = (category: string): string => {
    const colors: { [key: string]: string } = {
        공부: "#0EA5E9",
        업무: "#A855F7",
        약속: "#EC4899",
        생활: "#10B981",
        건강: "#FF9B82",
        구글: "#00085c",
        기타: "#F59E0B",
    };
    return colors[category] || colors["기타"];
};

/**
 * Get text color class for NotificationPanel styling
 * @param category - Category name
 * @returns Tailwind class string for background and text color (lighter version)
 */
export const getCategoryColorLight = (category: string): string => {
    const colors: { [key: string]: string } = {
        공부: "bg-[#E0F2FE] text-[#0EA5E9]",
        업무: "bg-[#F3E8FF] text-[#A855F7]",
        약속: "bg-[#FCE7F3] text-[#EC4899]",
        생활: "bg-[#D1FAE5] text-[#10B981]",
        건강: "bg-[#FFF0EB] text-[#FF9B82]",
        구글: "bg-[#E8F5E9] text-[#00085c]",
        기타: "bg-[#FEF3C7] text-[#F59E0B]",
    };
    return colors[category] || colors["기타"];
};

/**
 * Convert time string to percentage position in a 24-hour timeline
 * @param time - Time string in "HH:MM" format
 * @returns Percentage (0-100) representing position in 24-hour day
 */
export const getTimePosition = (time: string): number => {
    if (!time) return 0;
    const [hours, minutes] = time.split(":").map(Number);
    const totalMinutes = hours * 60 + minutes;
    return (totalMinutes / (24 * 60)) * 100;
};

/**
 * Convert duration in minutes to percentage height in a 24-hour timeline
 * @param duration - Duration in minutes
 * @param isAllDay - Optional flag for all-day events
 * @returns Percentage (0-100) representing height in 24-hour day
 */
export const getDurationHeight = (duration: number, isAllDay: boolean = false): number => {
    if (isAllDay) {
        return 100; // Full height for all-day events
    }
    return (duration / (24 * 60)) * 100;
};
