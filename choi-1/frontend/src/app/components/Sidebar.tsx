import { User, Calendar, Settings, LogOut, ChevronRight, Check } from 'lucide-react';

interface SidebarProps {
    activeTab: 'todo' | 'calendar' | 'routine' | 'settings';
    onTabChange: (tab: 'todo' | 'calendar' | 'routine' | 'settings') => void;
    userName?: string;
    userEmoji?: string;
    userEmail?: string;
    familyMembers?: Array<{
        id: string;
        name: string;
        emoji: string;
        color?: string;
    }>;
    selectedMembers?: string[];
    onMemberSelect?: (memberId: string) => void;
    onProfileClick?: () => void;
    onSettingsClick?: () => void;
    onLogoutClick?: () => void;
}

export function Sidebar({
    activeTab,
    onTabChange,
    userName = '사용자',
    userEmoji = '🐻',
    userEmail = '',
    familyMembers = [],
    selectedMembers = [],
    onMemberSelect,
    onProfileClick,
    onSettingsClick,
    onLogoutClick,
}: SidebarProps) {
    const navItems = [
        { id: 'todo' as const, label: 'ToDo', icon: Check },
        { id: 'calendar' as const, label: '캘린더', icon: Calendar },

        { id: 'settings' as const, label: '설정', icon: Settings },
    ];

    return (
        <aside className="w-64 bg-white border-r border-[#E5E7EB] flex flex-col h-screen sticky top-0">
            {/* Profile Section */}
            <div
                className="p-4 border-b border-[#E5E7EB] cursor-pointer hover:bg-[#F9FAFB] transition-colors"
                onClick={onProfileClick}
            >
                <div className="flex items-center gap-3">
                    <div className="w-12 h-12 rounded-full bg-gradient-to-br from-[#FFD4C8] to-[#FF9B82] flex items-center justify-center">
                        <span className="text-2xl">{userEmoji}</span>
                    </div>
                    <div className="flex-1 min-w-0">
                        <p className="font-medium text-[#1F2937] truncate">{userName}</p>
                        <p className="text-xs text-[#6B7280] truncate">{userEmail}</p>
                    </div>
                    <ChevronRight size={16} className="text-[#9CA3AF]" />
                </div>
            </div>

            {/* Navigation */}
            <nav className="flex-1 p-4">
                <div className="space-y-1">
                    {navItems.map((item) => {
                        const Icon = item.icon;
                        const isActive = activeTab === item.id;
                        return (
                            <button
                                key={item.id}
                                onClick={() => onTabChange(item.id)}
                                className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg transition-all ${isActive
                                    ? 'bg-[#FF9B82] text-white'
                                    : 'text-[#6B7280] hover:bg-[#F9FAFB] hover:text-[#1F2937]'
                                    }`}
                            >
                                <Icon size={20} />
                                <span className="font-medium">{item.label}</span>
                            </button>
                        );
                    })}
                </div>
            </nav>

            {/* Family Members Section */}
            {familyMembers.length > 0 && (
                <div className="p-4 border-t border-[#E5E7EB]">
                    <p className="text-xs font-medium text-[#9CA3AF] mb-3 px-2">가족 구성원</p>
                    <div className="space-y-1">
                        {familyMembers.map((member) => {
                            const isSelected = selectedMembers.includes(member.id);
                            return (
                                <button
                                    key={member.id}
                                    onClick={() => onMemberSelect?.(member.id)}
                                    className={`w-full flex items-center gap-3 px-3 py-2 rounded-lg transition-all ${isSelected
                                        ? 'bg-[#FFF0EB] text-[#FF9B82]'
                                        : 'text-[#6B7280] hover:bg-[#F9FAFB]'
                                        }`}
                                >
                                    <span className="text-lg">{member.emoji}</span>
                                    <span className="flex-1 text-left text-sm font-medium truncate">
                                        {member.name}
                                    </span>
                                    {isSelected && (
                                        <div className="w-2 h-2 rounded-full bg-[#FF9B82]" />
                                    )}
                                </button>
                            );
                        })}
                    </div>
                </div>
            )}

            {/* Footer Actions */}
            <div className="p-4 border-t border-[#E5E7EB] space-y-1">
                <button
                    onClick={onSettingsClick}
                    className="w-full flex items-center gap-3 px-4 py-2.5 text-[#6B7280] hover:bg-[#F9FAFB] rounded-lg transition-colors"
                >
                    <User size={18} />
                    <span className="text-sm">마이페이지</span>
                </button>
                <button
                    onClick={onLogoutClick}
                    className="w-full flex items-center gap-3 px-4 py-2.5 text-[#EF4444] hover:bg-[#FEF2F2] rounded-lg transition-colors"
                >
                    <LogOut size={18} />
                    <span className="text-sm">로그아웃</span>
                </button>
            </div>
        </aside>
    );
}

export default Sidebar;
