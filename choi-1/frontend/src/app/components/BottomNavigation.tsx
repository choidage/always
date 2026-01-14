import { Check, Calendar, Settings } from 'lucide-react';

interface BottomNavigationProps {
    activeTab: 'todo' | 'calendar' | 'routine' | 'settings';
    onTabChange: (tab: 'todo' | 'calendar' | 'routine' | 'settings') => void;
}

export function BottomNavigation({ activeTab, onTabChange }: BottomNavigationProps) {
    const navItems = [
        { id: 'todo' as const, label: 'ToDo', icon: Check },
        { id: 'calendar' as const, label: '캘린더', icon: Calendar },

        { id: 'settings' as const, label: '설정', icon: Settings },
    ];

    return (
        <nav className="fixed bottom-0 left-0 right-0 bg-white border-t border-[#E5E7EB] z-40 safe-area-bottom">
            <div className="flex justify-around items-center h-16 max-w-[768px] mx-auto">
                {navItems.map((item) => {
                    const Icon = item.icon;
                    const isActive = activeTab === item.id;
                    return (
                        <button
                            key={item.id}
                            onClick={() => onTabChange(item.id)}
                            className={`flex flex-col items-center justify-center flex-1 h-full transition-colors ${isActive ? 'text-[#FF9B82]' : 'text-[#9CA3AF]'
                                }`}
                        >
                            <Icon
                                size={22}
                                strokeWidth={isActive ? 2.5 : 2}
                                className="mb-1"
                            />
                            <span className={`text-xs ${isActive ? 'font-medium' : ''}`}>
                                {item.label}
                            </span>
                            {isActive && (
                                <div className="absolute top-0 w-12 h-0.5 bg-[#FF9B82] rounded-full" />
                            )}
                        </button>
                    );
                })}
            </div>
        </nav>
    );
}

export default BottomNavigation;
