import { ReactNode } from 'react';
import { useResponsive } from '@/hooks/useResponsive';
import { Sidebar } from './Sidebar';
import { BottomNavigation } from './BottomNavigation';

interface ResponsiveLayoutProps {
    children: ReactNode;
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
    sidePanel?: ReactNode;
    showSidePanel?: boolean;
}

export function ResponsiveLayout({
    children,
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
    sidePanel,
    showSidePanel = false,
}: ResponsiveLayoutProps) {
    const { isMobile, isDesktop } = useResponsive();

    return (
        <div className="min-h-screen bg-[#FAFAFA] flex">
            {/* Desktop Sidebar - Hidden on mobile/tablet */}
            {isDesktop && (
                <Sidebar
                    activeTab={activeTab}
                    onTabChange={onTabChange}
                    userName={userName}
                    userEmoji={userEmoji}
                    userEmail={userEmail}
                    familyMembers={familyMembers}
                    selectedMembers={selectedMembers}
                    onMemberSelect={onMemberSelect}
                    onProfileClick={onProfileClick}
                    onSettingsClick={onSettingsClick}
                    onLogoutClick={onLogoutClick}
                />
            )}

            {/* Main Content Area */}
            <div className="flex-1 flex flex-col min-h-screen">
                {/* Main Content */}
                <main className={`flex-1 overflow-auto ${isMobile ? 'pb-16' : ''}`}>
                    <div className={`
            h-full
            ${isDesktop && showSidePanel ? 'flex' : ''}
          `}>
                        {/* Primary Content */}
                        <div className={`
              ${isDesktop && showSidePanel ? 'flex-1' : 'w-full'}
              max-w-none
            `}>
                            {children}
                        </div>

                        {/* Side Panel - Desktop Only */}
                        {isDesktop && showSidePanel && sidePanel && (
                            <aside className="w-[400px] border-l border-[#E5E7EB] bg-white overflow-auto">
                                {sidePanel}
                            </aside>
                        )}
                    </div>
                </main>

                {/* Mobile Bottom Navigation - Hidden on desktop */}
                {isMobile && (
                    <BottomNavigation
                        activeTab={activeTab}
                        onTabChange={onTabChange}
                    />
                )}
            </div>
        </div>
    );
}

export default ResponsiveLayout;
