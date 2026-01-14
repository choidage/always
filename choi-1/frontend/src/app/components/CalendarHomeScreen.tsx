import { useState, useEffect, useCallback, useRef } from "react";
import {
  Bell,
  Pencil,
  Check,
  Edit2,
  User,
  Settings,
  Users,
  HelpCircle,
  LogOut,
  ChevronRight,
  Mic,
  Camera,
  FileText,
  X,
  Clock,
  Tag,
  Calendar,
  Repeat,
  Trash2,
  MapPin,
  Plus,
  RefreshCw,
} from "lucide-react";
import { MemberAddSheet } from "./MemberAddSheet";
import { WorkContactAddSheet } from "./WorkContactAddSheet";
import { CommunityScreen } from "./CommunityScreen";
import { MyPageScreen } from "./MyPageScreen";
import { SettingsScreen } from "./SettingsScreen";
import { ProfileManagementScreen } from "./ProfileManagementScreen";
import { CategoryManagementScreen } from "./CategoryManagementScreen";
import { NotificationPanel } from "./NotificationPanel";
import { InputMethodModal } from "./InputMethodModal";
import { AddTodoModal, TodoFormData } from "./AddTodoModal";
import { MonthCalendar } from "./MonthCalendar";
import { WeekCalendar } from "./WeekCalendar";
import { DayCalendar } from "./DayCalendar";
import { toast } from "sonner";
import { apiClient } from "@/services/apiClient";
import { formatDuration } from "@/utils/formatDuration";
import { useResponsive } from "@/hooks/useResponsive";
import { TodoDetailPanel, TodoItem } from "./TodoDetailPanel";


export function CalendarHomeScreen() {
  // Responsive hook for screen size detection
  const { isMobile, isTablet, isDesktop, isLargeDesktop } = useResponsive();



  const [showMemberAddSheet, setShowMemberAddSheet] = useState(false);
  const [showWorkContactAddSheet, setShowWorkContactAddSheet] = useState(false);
  const [showCommunityScreen, setShowCommunityScreen] = useState(false);
  const [activeTab, setActiveTab] = useState<"todo" | "calendar">("todo");
  const [showProfileMenu, setShowProfileMenu] = useState(false);
  const [showMyPageScreen, setShowMyPageScreen] = useState(false);
  const [showSettingsScreen, setShowSettingsScreen] = useState(false);
  const [showProfileManagementScreen, setShowProfileManagementScreen] = useState(false);
  const [showCategoryManagementScreen, setShowCategoryManagementScreen] = useState(false);
  const [showNotificationPanel, setShowNotificationPanel] = useState(false);
  // 읽음 상태를 localStorage에서 불러오기
  // 예정된 알림과 지나간 알림의 읽음 상태를 분리하여 관리
  const [readUpcomingNotificationIds, setReadUpcomingNotificationIds] = useState<Set<string>>(() => {
    try {
      const saved = localStorage.getItem('readUpcomingNotificationIds');
      if (saved) {
        const parsed = JSON.parse(saved);
        return new Set(Array.isArray(parsed) ? parsed : []);
      }
    } catch (error) {
      console.error("읽음 예정 알림 상태 불러오기 실패:", error);
    }
    return new Set();
  });
  const [readPastNotificationIds, setReadPastNotificationIds] = useState<Set<string>>(() => {
    try {
      const saved = localStorage.getItem('readPastNotificationIds');
      if (saved) {
        const parsed = JSON.parse(saved);
        return new Set(Array.isArray(parsed) ? parsed : []);
      }
    } catch (error) {
      console.error("읽음 지나간 알림 상태 불러오기 실패:", error);
    }
    return new Set();
  });
  // 기존 호환성을 위한 readNotificationIds (지나간 알림용)
  const readNotificationIds = readPastNotificationIds;
  const [showTodoDetailFromNotification, setShowTodoDetailFromNotification] = useState(false);

  // 읽음 상태를 localStorage에 저장
  useEffect(() => {
    try {
      localStorage.setItem('readUpcomingNotificationIds', JSON.stringify(Array.from(readUpcomingNotificationIds)));
    } catch (error) {
      console.error("읽음 예정 알림 상태 저장 실패:", error);
    }
  }, [readUpcomingNotificationIds]);

  useEffect(() => {
    try {
      localStorage.setItem('readPastNotificationIds', JSON.stringify(Array.from(readPastNotificationIds)));
    } catch (error) {
      console.error("읽음 지나간 알림 상태 저장 실패:", error);
    }
  }, [readPastNotificationIds]);
  const [calendarView, setCalendarView] = useState<"month" | "week" | null>(null);
  const [userEmail, setUserEmail] = useState("always-plan@email.com");
  const [userName, setUserName] = useState("나");
  const [selectedEmoji, setSelectedEmoji] = useState("🐼");
  const [selectedDate, setSelectedDate] = useState<string | null>(null);

  // Family members for user selection
  interface FamilyMember {
    id: string;
    name: string;
    emoji: string;
    color: string;
    phone?: string;
    memo?: string;
  }

  // 가족 구성원 초기값은 빈 배열로 시작 (API에서 로드)
  const [familyMembers, setFamilyMembers] = useState<FamilyMember[]>([]);

  // localStorage에서 선택된 구성원 불러오기
  const loadSelectedMembers = (): string[] => {
    try {
      const saved = localStorage.getItem('selectedMembers');
      if (saved) {
        const parsed = JSON.parse(saved);
        return Array.isArray(parsed) && parsed.length > 0 ? parsed : ["me"];
      }
    } catch (error) {
      console.error("선택된 구성원 불러오기 실패:", error);
    }
    return ["me"];
  };

  const [selectedMembers, setSelectedMembers] = useState<string[]>(loadSelectedMembers());

  const toggleMemberSelection = (memberId: string) => {
    setSelectedMembers((prev) => {
      const newSelection = prev.includes(memberId)
        ? prev.filter((id) => id !== memberId)
        : [...prev, memberId];

      // localStorage에 저장
      try {
        localStorage.setItem('selectedMembers', JSON.stringify(newSelection));
      } catch (error) {
        console.error("선택된 구성원 저장 실패:", error);
      }

      return newSelection;
    });
  };

  // Draggable FAB state - 기본값을 우측 하단으로 설정 (우측에서 왼쪽으로 이동 가능)
  const [fabPosition, setFabPosition] = useState({ x: 0, y: 0 });
  const [isDragging, setIsDragging] = useState(false);
  const [dragStart, setDragStart] = useState({ x: 0, y: 0 });
  const [hasMoved, setHasMoved] = useState(false);
  const [showInputMethodModal, setShowInputMethodModal] = useState(false);
  const [inputMethodInitialMode, setInputMethodInitialMode] = useState<'voice' | 'camera' | null>('voice');
  const [showAddTodoModal, setShowAddTodoModal] = useState(false);
  const [selectedTodoForDetail, setSelectedTodoForDetail] = useState<string | null>(null);
  const [editingTodoId, setEditingTodoId] = useState<string | null>(null);
  // 체크리스트 항목 상태 관리 (id별로 completed 상태 저장)
  const [checklistItemStates, setChecklistItemStates] = useState<Record<string, Record<string, boolean>>>({});
  // 검색 기능
  const [searchQuery, setSearchQuery] = useState<string>("");
  const [showSearchResults, setShowSearchResults] = useState<boolean>(false);

  // 패널 상호 배제 로직
  useEffect(() => {
    if (showAddTodoModal) {
      setShowNotificationPanel(false);
      setSelectedTodoForDetail(null);
    }
  }, [showAddTodoModal]);

  useEffect(() => {
    if (showNotificationPanel) {
      setShowAddTodoModal(false);
      setSelectedTodoForDetail(null);
    }
  }, [showNotificationPanel]);

  useEffect(() => {
    if (selectedTodoForDetail) {
      setShowAddTodoModal(false);
      setShowNotificationPanel(false);
    }
  }, [selectedTodoForDetail]);

  const handleFabMouseDown = (e: React.MouseEvent) => {
    e.preventDefault();
    setHasMoved(false);
    setIsDragging(true);
    setDragStart({
      x: e.clientX - fabPosition.x,
      y: e.clientY - fabPosition.y,
    });
  };

  const handleFabTouchStart = (e: React.TouchEvent) => {
    e.preventDefault();
    const touch = e.touches[0];
    setHasMoved(false);
    setIsDragging(true);
    setDragStart({
      x: touch.clientX - fabPosition.x,
      y: touch.clientY - fabPosition.y,
    });
  };

  const handleFabMouseUp = () => {
    if (isDragging && !hasMoved) {
      // 다른 패널 닫기
      setShowNotificationPanel(false);
      setSelectedTodoForDetail(null);

      if (isDesktop) {
        // 데스크탑에서는 바로 일정 추가 모달 열기
        setEditingTodoId(null);
        setExtractedText("");
        setExtractedTodoInfo(null);
        setShowAddTodoModal(true);
      } else {
        // 모바일에서는 입력 방식 선택 모달 열기
        setExtractedText("");
        setExtractedTodoInfo(null);
        setShowInputMethodModal(true);
      }
    }
    setIsDragging(false);
  };

  // Add event listeners for dragging
  useEffect(() => {
    const handleMouseMove = (e: MouseEvent) => {
      if (isDragging) {
        setHasMoved(true);
        setFabPosition({
          x: e.clientX - dragStart.x,
          y: e.clientY - dragStart.y,
        });
      }
    };

    const handleTouchMove = (e: TouchEvent) => {
      if (isDragging) {
        setHasMoved(true);
        const touch = e.touches[0];
        setFabPosition({
          x: touch.clientX - dragStart.x,
          y: touch.clientY - dragStart.y,
        });
      }
    };

    const handleInteractionEnd = () => {
      if (isDragging && !hasMoved) {
        // 다른 패널 닫기
        setShowNotificationPanel(false);
        setSelectedTodoForDetail(null);

        if (isDesktop) {
          // 데스크탑에서는 바로 일정 추가 모달 열기
          setEditingTodoId(null);
          setExtractedText("");
          setExtractedTodoInfo(null);
          setShowAddTodoModal(true);
        } else {
          // 모바일에서는 입력 방식 선택 모달 열기
          setExtractedText("");
          setExtractedTodoInfo(null);
          setShowInputMethodModal(true);
        }
      }
      setIsDragging(false);
    };

    window.addEventListener("mousemove", handleMouseMove);
    window.addEventListener("mouseup", handleInteractionEnd);
    window.addEventListener("touchmove", handleTouchMove);
    window.addEventListener("touchend", handleInteractionEnd);

    return () => {
      window.removeEventListener("mousemove", handleMouseMove);
      window.removeEventListener("mouseup", handleInteractionEnd);
      window.removeEventListener("touchmove", handleTouchMove);
      window.removeEventListener("touchend", handleInteractionEnd);
    };
  }, [isDragging, hasMoved, dragStart, fabPosition.x, fabPosition.y, isDesktop]);

  // Google Calendar OAuth 콜백 처리
  useEffect(() => {
    const handleGoogleCalendarCallback = async () => {
      const urlParams = new URLSearchParams(window.location.search);
      const code = urlParams.get('code');
      const state = urlParams.get('state');
      const scope = urlParams.get('scope');

      // Google Calendar OAuth 콜백인지 확인 (scope에 calendar가 포함되어 있거나 저장된 state가 있는 경우)
      const storedState = localStorage.getItem('google_calendar_oauth_state');
      const isCalendarCallback = code && state && (
        (scope && scope.includes('calendar')) ||
        storedState === state
      );

      if (isCalendarCallback) {
        try {
          if (storedState && storedState !== state) {
            console.error('[Google Calendar] State 불일치');
            toast.error('Google Calendar 연동에 실패했습니다.');
            // URL 정리
            window.history.replaceState({}, document.title, window.location.pathname);
            return;
          }

          console.log('[Google Calendar] OAuth 콜백 처리 시작...');

          // 백엔드로 콜백 처리 요청
          await apiClient.googleCalendarCallback(code, state);
          toast.success('Google Calendar 연동이 완료되었습니다.');

          // localStorage 정리
          localStorage.removeItem('google_calendar_oauth_state');

          // URL 정리
          window.history.replaceState({}, document.title, window.location.pathname);

          // 페이지 새로고침하여 캘린더 데이터 로드
          window.location.reload();
        } catch (error: any) {
          console.error('[Google Calendar] OAuth callback error:', error);
          toast.error('Google Calendar 연동에 실패했습니다.');
          // URL 정리
          window.history.replaceState({}, document.title, window.location.pathname);
          localStorage.removeItem('google_calendar_oauth_state');
        }
      }
    };

    handleGoogleCalendarCallback();
  }, []);

  // Google Calendar 동기화 상태 관리
  const [syncStatus, setSyncStatus] = useState<'idle' | 'syncing' | 'success' | 'error' | 'disabled'>('idle');
  const [lastSyncTime, setLastSyncTime] = useState<Date | null>(null);
  const [syncError, setSyncError] = useState<string | null>(null);
  // ref로 관리하여 함수 재생성 방지 (UI 표시는 state로)
  const isSyncInFlightRef = useRef(false);
  const lastSyncTimestampRef = useRef<number>(0);
  const SYNC_COOLDOWN_MS = 30000; // 30초 쿨다운

  // Google Calendar 이벤트 가져오기 함수 (재사용 가능하도록 분리)
  const loadGoogleCalendarEvents = useCallback(async (force: boolean = false) => {
    // 쿨다운 체크
    const now = Date.now();
    if (!force && (isSyncInFlightRef.current || (now - lastSyncTimestampRef.current < SYNC_COOLDOWN_MS))) {
      const remainingSeconds = Math.ceil((SYNC_COOLDOWN_MS - (now - lastSyncTimestampRef.current)) / 1000);
      console.log(`[Google Calendar] 동기화 쿨다운 중... (${remainingSeconds}초 남음)`);
      return;
    }

    isSyncInFlightRef.current = true;
    setSyncStatus('syncing');
    setSyncError(null);
    lastSyncTimestampRef.current = now;

    try {
      const calendarStatusResponse = await apiClient.getCalendarStatus();
      const googleCalendarEnabled = calendarStatusResponse.data?.enabled || false;
      const googleCalendarConnected = calendarStatusResponse.data?.connected || false;
      const googleCalendarImportEnabled = calendarStatusResponse.data?.import_enabled || false;

      // 가져오기가 활성화되어 있고 연동이 되어 있을 때만 Google Calendar 이벤트 가져오기
      if (googleCalendarEnabled && googleCalendarConnected && googleCalendarImportEnabled) {
        console.log('[Google Calendar] 가져오기 활성화됨, 이벤트 가져오기 시작...');

        // 시간 범위 설정 (2주 전 ~ 6주 후)
        const now = new Date();
        const timeMin = new Date(now.getTime() - 14 * 24 * 60 * 60 * 1000); // 2주 전
        const timeMax = new Date(now.getTime() + 42 * 24 * 60 * 60 * 1000); // 6주 후

        const timeMinISO = timeMin.toISOString();
        const timeMaxISO = timeMax.toISOString();

        console.log('[Google Calendar] 이벤트 요청:', { timeMin: timeMinISO, timeMax: timeMaxISO });

        try {
          const eventsResponse = await apiClient.getGoogleCalendarEvents(timeMinISO, timeMaxISO);
          console.log('[Google Calendar] 이벤트 응답:', eventsResponse.data);

          if (eventsResponse.data?.success && eventsResponse.data?.events) {
            const googleEvents = eventsResponse.data.events;
            console.log(`[Google Calendar] ${googleEvents.length}개 이벤트 받음`);

            // Google Calendar 이벤트를 Todo 형식으로 변환
            const formattedGoogleEvents = googleEvents.map((event: any) => {
              const dateStr = event.date || new Date().toISOString().split('T')[0];
              const endDateStr = event.end_date || undefined;
              const isAllDay = event.all_day || false;

              // duration 계산 (하루종일이 아닌 경우만)
              let duration = 60;
              if (!isAllDay && event.start_time && event.end_time) {
                const [startHours, startMinutes] = event.start_time.split(':').map(Number);
                const [endHours, endMinutes] = event.end_time.split(':').map(Number);
                const startTotal = startHours * 60 + startMinutes;
                const endTotal = endHours * 60 + endMinutes;
                duration = endTotal - startTotal;
              } else if (isAllDay && endDateStr) {
                // 하루종일이고 여러 날짜에 걸친 경우, 날짜 차이로 duration 계산
                const startDate = new Date(dateStr);
                const endDate = new Date(endDateStr);
                const daysDiff = Math.ceil((endDate.getTime() - startDate.getTime()) / (1000 * 60 * 60 * 24));
                duration = daysDiff * 24 * 60; // 일수를 분으로 변환
              }

              // notification_reminders 파싱
              let notificationReminders: Array<{ value: number; unit: 'minutes' | 'hours' | 'days' | 'weeks' }> = [];
              if (event.notification_reminders) {
                try {
                  const parsed = Array.isArray(event.notification_reminders)
                    ? event.notification_reminders
                    : (typeof event.notification_reminders === 'string'
                      ? JSON.parse(event.notification_reminders)
                      : []);
                  if (Array.isArray(parsed)) {
                    notificationReminders = parsed.map((r: any) => ({
                      value: Number(r.value) || 30,
                      unit: r.unit || 'minutes'
                    }));
                  }
                } catch (e) {
                  console.error('Failed to parse notification_reminders:', e);
                }
              }

              // repeat_pattern 파싱
              let repeatPattern: any = undefined;
              if (event.repeat_pattern) {
                try {
                  repeatPattern = typeof event.repeat_pattern === 'string'
                    ? JSON.parse(event.repeat_pattern)
                    : event.repeat_pattern;
                } catch (e) {
                  console.error('Failed to parse repeat_pattern:', e);
                }
              }

              // repeat_end_date 파싱
              let repeatEndDate: string | undefined = undefined;
              if (event.repeat_end_date) {
                if (typeof event.repeat_end_date === 'string') {
                  repeatEndDate = event.repeat_end_date;
                } else if (event.repeat_end_date instanceof Date) {
                  const year = event.repeat_end_date.getFullYear();
                  const month = event.repeat_end_date.getMonth() + 1;
                  const day = event.repeat_end_date.getDate();
                  repeatEndDate = `${year}-${String(month).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
                }
              }

              return {
                // 구글 캘린더 이벤트 ID를 사용 (중복 제거를 위해 중요)
                id: event.google_calendar_event_id || `google_${event.id}`,
                title: event.title || '제목 없음',
                time: isAllDay ? '' : (event.start_time || "09:00"), // 하루종일이면 빈 문자열
                duration: duration > 0 ? duration : 60,
                completed: false,
                category: "구글",
                date: dateStr,
                endDate: endDateStr, // 종료 날짜 추가
                startTime: isAllDay ? undefined : event.start_time, // 하루종일이면 undefined
                endTime: isAllDay ? undefined : event.end_time, // 하루종일이면 undefined
                isAllDay: isAllDay,
                memo: event.description || "",
                location: event.location || "",
                hasNotification: notificationReminders.length > 0,
                alarmTimes: [],
                notificationReminders: notificationReminders, // 알림 정보 추가
                repeatType: event.repeat_type || "none", // 반복 타입 추가
                repeatEndDate: repeatEndDate, // 반복 종료 날짜 추가
                repeatPattern: repeatPattern, // 반복 패턴 추가
                checklistItems: [],
                memberId: undefined,
                isRoutine: false,
                source: 'google_calendar' as const,
                // 구글 캘린더 이벤트 ID (중복 제거의 핵심)
                googleCalendarEventId: event.id || event.google_calendar_event_id,
                sourceId: event.source_id, // Always Plan의 Todo ID (중복 제거용)
              };
            });

            // 기존 일정과 병합 (중복 제거)
            setTodos((prevTodos) => {
              // Always Plan 일정만 유지 (Google Calendar 이벤트는 새로 가져온 것으로 교체)
              // 단, bulkSynced=True인 Todo는 "동기화 후 저장"으로 영구 저장된 것이므로 항상 유지
              const alwaysPlanTodos = prevTodos.filter(t => {
                // bulkSynced=True인 Todo는 항상 유지
                if (t.bulkSynced === true) {
                  return true;
                }
                // source가 'always_plan'이거나 없는 경우만 유지
                return t.source === 'always_plan' || !t.source;
              });

              // 기존 일정 ID와 Google Calendar 이벤트 ID를 모두 체크
              const existingIds = new Set(alwaysPlanTodos.map(t => t.id));

              // Always Plan 일정 중 google_calendar_event_id가 있는 것들의 이벤트 ID 수집
              const alwaysPlanGoogleEventIds = new Set(
                alwaysPlanTodos
                  .filter(t => t.googleCalendarEventId)
                  .map(t => t.googleCalendarEventId!)
              );

              // sourceId로 매칭된 일정 ID 수집 (더 정확한 중복 제거)
              const alwaysPlanSourceIds = new Set(
                alwaysPlanTodos
                  .map(t => t.id)
              );

              // 중복되지 않는 Google Calendar 이벤트만 추가
              // ID 기반 중복 제거 (제목+날짜+시간 기반은 제거 - 사용자 의도 반영)
              const newGoogleEvents = formattedGoogleEvents.filter(
                (event: any) => {
                  // 구글 캘린더 이벤트 ID (중복 제거의 핵심)
                  const googleEventId = event.googleCalendarEventId || event.id;

                  // 1. 프론트엔드에서 생성한 ID로 중복 체크
                  if (existingIds.has(event.id)) {
                    console.log(`[Google Calendar] 중복 제거 (프론트엔드 ID): ${event.id}`);
                    return false;
                  }

                  // 2. Always Plan 일정과 이미 매칭된 Google Calendar 이벤트는 표시하지 않음
                  // (googleCalendarEventId로 매칭된 일정은 이미 동기화된 것으로 간주)
                  // 이것이 가장 중요한 중복 제거: 내가 만든 일정이 구글에 동기화되면 google_calendar_event_id가 저장됨
                  if (googleEventId && alwaysPlanGoogleEventIds.has(googleEventId)) {
                    console.log(`[Google Calendar] 중복 제거 (내가 동기화한 일정 - googleCalendarEventId): ${googleEventId}`);
                    return false;
                  }

                  // 3. sourceId로 중복 체크 (extendedProperties 또는 description에서 추출)
                  // 내가 만든 일정이 구글에 동기화될 때 sourceId가 설정됨
                  if (event.sourceId) {
                    if (alwaysPlanSourceIds.has(event.sourceId)) {
                      console.log(`[Google Calendar] 중복 제거 (내가 만든 일정 - sourceId): ${event.sourceId}`);
                      return false;
                    }
                  }

                  // 4. 제목+날짜+시간 기반 중복 제거는 제거 (사용자가 비슷한 일정을 만들 수 있도록)
                  return true;
                }
              );

              const matchedCount = alwaysPlanGoogleEventIds.size;
              console.log(`[Google Calendar] Always Plan 일정: ${alwaysPlanTodos.length}개 (${matchedCount}개가 Google Calendar와 매칭됨), 새 Google 이벤트: ${newGoogleEvents.length}개`);

              // Always Plan 일정과 새로 가져온 Google Calendar 이벤트 병합
              const mergedTodos = [...alwaysPlanTodos, ...newGoogleEvents];

              // 최종적으로 ID 기반 중복 제거만 수행 (제목+날짜+시간 기반은 제거)
              const finalUniqueTodos: any[] = [];
              const finalSeenIds = new Set<string>();

              for (const todo of mergedTodos) {
                // ID가 있으면 ID로, 없으면 생성
                const todoId = todo.id || `temp_${Date.now()}_${Math.random()}`;

                if (!finalSeenIds.has(todoId)) {
                  finalSeenIds.add(todoId);
                  finalUniqueTodos.push(todo);
                } else {
                  console.log(`[최종 중복 제거] ID: ${todoId} (${todo.title})`);
                }
              }

              console.log(`[최종] 중복 제거 전: ${mergedTodos.length}개, 제거 후: ${finalUniqueTodos.length}개`);

              return finalUniqueTodos;
            });

            // 동기화 성공
            setSyncStatus('success');
            setLastSyncTime(new Date());
            setSyncError(null);
          } else {
            console.warn('[Google Calendar] 이벤트가 없거나 실패:', eventsResponse.data);
            setSyncStatus('error');
            setSyncError('이벤트 데이터를 받지 못했습니다.');
          }
        } catch (error: any) {
          console.error('[Google Calendar] 이벤트 가져오기 실패:', error);
          console.error('[Google Calendar] 에러 상세:', error.response?.data || error.message);
          setSyncStatus('error');
          setSyncError(error.response?.data?.detail || error.message || '동기화에 실패했습니다.');
        }
      } else {
        console.log('[Google Calendar] 연동 비활성화됨 또는 연결 안됨');

        // Google Calendar 연동이 비활성화된 경우, Google Calendar 이벤트 제거
        // 단, bulkSynced=True인 Todo는 "동기화 후 저장"으로 영구 저장된 것이므로 유지
        setTodos((prevTodos) => {
          const filteredTodos = prevTodos.filter(
            (todo: any) => {
              // bulkSynced=True인 Todo는 항상 유지 (동기화 후 저장으로 영구 저장됨)
              if (todo.bulkSynced === true) {
                return true;
              }
              // source가 'google_calendar'이거나 googleCalendarEventId가 있지만 bulkSynced가 아닌 경우만 제거
              return todo.source !== 'google_calendar' && !todo.googleCalendarEventId;
            }
          );
          const removedCount = prevTodos.length - filteredTodos.length;
          if (removedCount > 0) {
            console.log(`[Google Calendar] ${removedCount}개 이벤트 제거됨 (연동 비활성화, bulkSynced=True인 일정은 유지)`);
          }
          return filteredTodos;
        });

        // 동기화 상태를 비활성화로 설정
        setSyncStatus('disabled');
      }
    } catch (error: any) {
      console.error('[Google Calendar] 상태 확인 실패:', error);
      setSyncStatus('error');
      setSyncError(error.response?.data?.detail || error.message || '상태 확인에 실패했습니다.');
    } finally {
      isSyncInFlightRef.current = false;
    }
  }, []); // 의존성 배열 비움 - ref 사용하므로 재생성 불필요

  // 알림 발송 주기적 체크 (5분마다)
  useEffect(() => {
    const checkNotifications = async () => {
      try {
        await apiClient.sendScheduledNotifications();
      } catch (error) {
        console.error("알림 발송 체크 실패:", error);
      }
    };

    // 즉시 한 번 실행
    checkNotifications();

    // 5분마다 실행
    const interval = setInterval(checkNotifications, 5 * 60 * 1000);

    return () => clearInterval(interval);
  }, []);

  useEffect(() => {
    const loadInitialData = async () => {
      // 사용자 정보 변수 (모든 try-catch 블록에서 사용 가능하도록 함수 최상단에 선언)
      let currentUserName = "나";
      let currentUserEmoji = "🐼";

      // 1. 사용자 정보 로드 (별도 try-catch로 분리)
      try {
        const userResponse = await apiClient.getCurrentUser();
        if (userResponse.data) {
          currentUserName = userResponse.data.name || "나";
          currentUserEmoji = userResponse.data.avatar_emoji || "🐼";
          setUserName(currentUserName);
          setUserEmail(userResponse.data.email || "always-plan@email.com");
          setSelectedEmoji(currentUserEmoji);
        }
      } catch (error) {
        console.error("사용자 정보 로드 실패:", error);
        // 에러가 발생해도 기본값 사용
      }

      // 2. 일정 로드 (Google Calendar 이벤트와 병합하기 전에 먼저 로드)
      let baseTodos: any[] = [];
      try {
        const todosResponse = await apiClient.getTodos();
        if (todosResponse.data && Array.isArray(todosResponse.data)) {
          const formattedTodos = todosResponse.data.map((todo: any) => {
            // duration 계산 (start_time과 end_time이 있는 경우)
            let duration = 60;
            if (todo.start_time && todo.end_time) {
              const [startHours, startMinutes] = todo.start_time.split(':').map(Number);
              const [endHours, endMinutes] = todo.end_time.split(':').map(Number);
              const startTotal = startHours * 60 + startMinutes;
              const endTotal = endHours * 60 + endMinutes;
              duration = endTotal - startTotal;
            }

            // notification_times 파싱 (구버전 호환)
            let alarmTimes: string[] = [];
            if (todo.notification_times) {
              try {
                alarmTimes = typeof todo.notification_times === 'string'
                  ? JSON.parse(todo.notification_times)
                  : todo.notification_times;
              } catch (e) {
                alarmTimes = [];
              }
            }

            // notification_reminders 파싱 (새로운 형식)
            let notificationReminders: Array<{ value: number; unit: 'minutes' | 'hours' | 'days' | 'weeks' }> = [];
            if (todo.notification_reminders) {
              try {
                const parsed = typeof todo.notification_reminders === 'string'
                  ? JSON.parse(todo.notification_reminders)
                  : todo.notification_reminders;
                if (Array.isArray(parsed)) {
                  notificationReminders = parsed.map((r: any) => ({
                    value: Number(r.value) || 30,
                    unit: r.unit || 'minutes'
                  }));
                }
              } catch (e) {
                console.error('Failed to parse notification_reminders:', e);
                notificationReminders = [];
              }
            }

            // repeat_end_date 파싱
            let repeatEndDate: string | undefined = undefined;
            if (todo.repeat_end_date) {
              if (todo.repeat_end_date instanceof Date) {
                const year = todo.repeat_end_date.getFullYear();
                const month = todo.repeat_end_date.getMonth() + 1;
                const day = todo.repeat_end_date.getDate();
                repeatEndDate = `${year}-${String(month).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
              } else if (typeof todo.repeat_end_date === 'string') {
                repeatEndDate = todo.repeat_end_date;
              }
            }

            // repeat_pattern 파싱
            let repeatPattern: any = undefined;
            if (todo.repeat_pattern) {
              try {
                repeatPattern = typeof todo.repeat_pattern === 'string'
                  ? JSON.parse(todo.repeat_pattern)
                  : todo.repeat_pattern;
              } catch (e) {
                console.error('Failed to parse repeat_pattern:', e);
                repeatPattern = undefined;
              }
            }

            // family_member_ids 파싱
            let memberId: string | undefined;
            let assignedMemberIds: string[] = [];
            if (todo.family_member_ids) {
              try {
                const memberIds = typeof todo.family_member_ids === 'string'
                  ? JSON.parse(todo.family_member_ids)
                  : todo.family_member_ids;
                if (Array.isArray(memberIds)) {
                  assignedMemberIds = memberIds;
                  memberId = memberIds.length > 0 ? memberIds[0] : undefined;
                } else {
                  assignedMemberIds = memberIds ? [memberIds] : [];
                  memberId = memberIds || undefined;
                }
              } catch (e) {
                memberId = undefined;
                assignedMemberIds = [];
              }
            }

            // 날짜 형식 변환 (Date 객체인 경우 문자열로 변환)
            let todoDate = todo.date;
            if (todoDate) {
              if (todoDate instanceof Date) {
                const year = todoDate.getFullYear();
                const month = todoDate.getMonth() + 1;
                const day = todoDate.getDate();
                todoDate = `${year}-${String(month).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
              } else if (typeof todoDate === 'string') {
                // 이미 문자열인 경우 그대로 사용
                todoDate = todoDate;
              }
            }

            // 종료 날짜 형식 변환 (기간 일정인 경우)
            let todoEndDate: string | undefined = undefined;
            if (todo.end_date) {
              if (todo.end_date instanceof Date) {
                const year = todo.end_date.getFullYear();
                const month = todo.end_date.getMonth() + 1;
                const day = todo.end_date.getDate();
                todoEndDate = `${year}-${String(month).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
              } else if (typeof todo.end_date === 'string') {
                todoEndDate = todo.end_date;
              }
            }

            return {
              id: todo.id,
              title: todo.title,
              // 하루종일 일정은 time을 빈 문자열로 설정
              time: todo.all_day ? '' : (todo.start_time || "09:00"),
              duration: duration > 0 ? duration : 60,
              completed: todo.status === 'completed',
              category: todo.category || "기타",
              date: todoDate,
              endDate: todoEndDate,  // 종료 날짜 추가
              startTime: todo.all_day ? undefined : todo.start_time,
              endTime: todo.all_day ? undefined : todo.end_time,
              isAllDay: todo.all_day || false,
              memo: todo.memo || todo.description || "",
              location: todo.location || "",
              hasNotification: todo.has_notification || false,
              alarmTimes: alarmTimes, // 구버전 호환
              notificationReminders: notificationReminders, // 새로운 알림 형식
              repeatType: todo.repeat_type || "none",
              repeatEndDate: repeatEndDate, // 반복 종료 날짜
              repeatPattern: repeatPattern, // 반복 패턴
              checklistItems: todo.checklist_items?.map((item: any) => item.text || item) || [],
              memberId: memberId,
              assignedMemberIds: assignedMemberIds, // 담당 프로필 ID 배열 저장
              isRoutine: false,
              source: 'always_plan' as const, // 기존 일정임을 명시
              googleCalendarEventId: todo.google_calendar_event_id || undefined, // Google Calendar 이벤트 ID 추가
              bulkSynced: todo.bulk_synced || false, // 동기화 후 저장 여부 (새로고침 후에도 유지되도록)
              todoGroupId: todo.todo_group_id || undefined, // 일정 그룹 ID (여러 날짜에 걸친 일정 묶기)
            };
          });
          baseTodos = formattedTodos;

          // Always Plan 일정들 사이에서도 중복 제거 (제목+날짜+시간 기준)
          const uniqueTodos: any[] = [];
          const seenKeys = new Set<string>();

          for (const todo of formattedTodos) {
            const dateStr = todo.date || '';
            const timeStr = todo.startTime || (todo.isAllDay ? 'all_day' : '');
            const key = `${todo.title}_${dateStr}_${timeStr}`.toLowerCase().trim();

            if (!seenKeys.has(key)) {
              seenKeys.add(key);
              uniqueTodos.push(todo);
            } else {
              console.log(`[Always Plan] 중복 제거: ${todo.title} ${dateStr} ${timeStr}`);
            }
          }

          console.log(`[Always Plan] 중복 제거 전: ${formattedTodos.length}개, 제거 후: ${uniqueTodos.length}개`);

          // 기존 일정을 먼저 설정
          setTodos(uniqueTodos);
          console.log(`[Always Plan] 기존 일정 ${formattedTodos.length}개 로드 완료`);
        }
      } catch (error) {
        console.error("일정 로드 실패:", error);
      }

      // 3. 가족 구성원 로드 (사용자 정보 로드 후 실행)
      try {
        const familyResponse = await apiClient.getFamilyMembers();
        if (familyResponse.data && Array.isArray(familyResponse.data)) {
          // 기본 색상 배열
          const defaultColors = [
            "#9B82FF", // 연한 보라색 (가족구성원 1)
            "#9ae3a9", // 연한 초록색
            "#FFD482", // 연한 노란색
            "#82D4FF", // 연한 파란색
            "#FF82D4", // 연한 분홍색
            "#FF9B82", // 연한 주황색 (나의 색상과 구분)
          ];

          const formattedMembers = familyResponse.data.map((member: any, index: number) => {
            // color_code가 있으면 사용, 없으면 기본 색상 배열에서 순차적으로 할당
            let memberColor = member.color_code || member.color;

            // 색상이 없거나 빈 문자열이면 기본 색상 배열에서 할당
            if (!memberColor || memberColor.trim() === '') {
              memberColor = defaultColors[index % defaultColors.length];
            }

            return {
              id: member.id,
              name: member.name,
              emoji: member.emoji || "🐼",
              color: memberColor,
              phone: member.phone_number,
              memo: member.notes,
            };
          });
          // "나" 항목을 항상 맨 앞에 추가 (현재 사용자 정보 기반)
          formattedMembers.unshift({
            id: "me", // 특별한 ID로 표시 (DB에 저장되지 않음)
            name: currentUserName,
            emoji: currentUserEmoji,
            color: "rgba(255, 155, 130, 0.6)",
            phone: undefined,
            memo: undefined,
          });
          setFamilyMembers(formattedMembers);
        }
      } catch (error) {
        console.error("가족 구성원 로드 실패:", error);
        // 에러가 발생해도 "나" 항목은 표시
        setFamilyMembers([{
          id: "me",
          name: currentUserName,
          emoji: currentUserEmoji,
          color: "rgba(255, 155, 130, 0.6)",
          phone: undefined,
          memo: undefined,
        }]);
      }

      // 5. Google Calendar 연동 상태 확인 및 이벤트 가져오기
      await loadGoogleCalendarEvents(true); // 초기 로드는 강제 실행
    };

    loadInitialData();
  }, []); // 컴포넌트 마운트 시 한 번만 실행

  // Google Calendar 초기 상태 확인 및 이벤트 로드 (마운트 시 한 번만)
  useEffect(() => {
    const initialCheck = async () => {
      console.log('[Google Calendar] 초기 상태 확인 실행...');
      try {
        const calendarStatusResponse = await apiClient.getCalendarStatus();
        const googleCalendarEnabled = calendarStatusResponse.data?.enabled || false;
        const googleCalendarConnected = calendarStatusResponse.data?.connected || false;
        const googleCalendarImportEnabled = calendarStatusResponse.data?.import_enabled || false;

        if (googleCalendarEnabled && googleCalendarConnected && googleCalendarImportEnabled) {
          console.log('[Google Calendar] 초기 이벤트 가져오기 시작...');
          await loadGoogleCalendarEvents(true); // 초기 로드는 강제 실행
        } else {
          console.log('[Google Calendar] 초기 로드 스킵 (토글 비활성화 또는 연결 안됨)');
          setSyncStatus('disabled');
        }
      } catch (error) {
        console.error('[Google Calendar] 초기 이벤트 가져오기 실패:', error);
      }
    };

    // 약간의 지연 후 실행 (초기 로드 완료 후)
    const timeoutId = setTimeout(initialCheck, 2000);

    return () => {
      clearTimeout(timeoutId);
    };
  }, [loadGoogleCalendarEvents]);

  // 화면이 포커스될 때 Google Calendar 이벤트 가져오기 (쿨다운 적용)
  useEffect(() => {
    const handleVisibilityChange = async () => {
      if (document.visibilityState === 'visible') {
        console.log('[Google Calendar] 화면 포커스 감지...');
        try {
          const calendarStatusResponse = await apiClient.getCalendarStatus();
          const googleCalendarEnabled = calendarStatusResponse.data?.enabled || false;
          const googleCalendarConnected = calendarStatusResponse.data?.connected || false;
          const googleCalendarImportEnabled = calendarStatusResponse.data?.import_enabled || false;

          if (googleCalendarEnabled && googleCalendarConnected && googleCalendarImportEnabled) {
            console.log('[Google Calendar] 화면 포커스 시 이벤트 가져오기 시작... (쿨다운 적용)');
            await loadGoogleCalendarEvents(false); // 쿨다운 적용
          }
        } catch (error) {
          console.error('[Google Calendar] 화면 포커스 시 이벤트 가져오기 실패:', error);
        }
      }
    };

    document.addEventListener('visibilitychange', handleVisibilityChange);
    return () => document.removeEventListener('visibilitychange', handleVisibilityChange);
  }, [loadGoogleCalendarEvents]);



  // Todo Item Interface
  interface TodoItem {
    source?: 'always_plan' | 'google_calendar';
    googleCalendarEventId?: string;
    bulkSynced?: boolean; // 동기화 후 저장 여부 (새로고침 후에도 유지되도록)
    todoGroupId?: string; // 여러 날짜에 걸친 일정을 묶기 위한 그룹 ID
    id: string;
    title: string;
    time: string;
    duration: number;
    completed: boolean;
    category: string;
    date?: string;
    endDate?: string; // 종료 날짜 (여러 날 선택 시)
    startTime?: string;
    endTime?: string;
    isAllDay?: boolean;
    memo?: string;
    location?: string;
    hasNotification?: boolean;
    alarmTimes?: string[]; // 구버전 호환
    notificationReminders?: Array<{ value: number; unit: 'minutes' | 'hours' | 'days' | 'weeks' }>; // 새로운 알림 형식
    repeatType?: "none" | "daily" | "weekly" | "monthly" | "yearly" | "weekdays" | "weekends" | "custom";
    repeatEndDate?: string; // 반복 종료 날짜
    repeatPattern?: any; // 반복 패턴 JSON
    type?: "todo" | "checklist";
    checklistItems?: string[];
    postponeMinutes?: number;
    postponeToNextDay?: boolean;
    memberId?: string;
    assignedMemberIds?: string[]; // 담당 프로필 ID 배열
    isRoutine?: boolean;
  }

  const [todos, setTodos] = useState<TodoItem[]>([]);

  // 검색 로직: 일정 이름, 메모, 체크리스트, 장소 검색
  const filteredTodos = searchQuery.trim()
    ? todos.filter((todo) => {
      const query = searchQuery.toLowerCase();
      // 일정 이름 검색
      const titleMatch = todo.title?.toLowerCase().includes(query);
      // 메모 검색
      const memoMatch = todo.memo?.toLowerCase().includes(query);
      // 장소 검색
      const locationMatch = todo.location?.toLowerCase().includes(query);
      // 체크리스트 검색
      const checklistMatch = todo.checklistItems?.some((item) =>
        item.toLowerCase().includes(query)
      );
      // 카테고리 검색
      const categoryMatch = todo.category?.toLowerCase().includes(query);

      return titleMatch || memoMatch || locationMatch || checklistMatch || categoryMatch;
    })
    : [];

  // 검색어 변경 핸들러
  const handleSearchChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value;
    setSearchQuery(value);
    setShowSearchResults(value.trim().length > 0);
  };

  // 검색창 포커스 핸들러
  const handleSearchFocus = () => {
    if (searchQuery.trim().length > 0) {
      setShowSearchResults(true);
    }
  };

  // 검색창 블러 핸들러
  const handleSearchBlur = () => {
    // 약간의 지연을 두어 클릭 이벤트가 먼저 처리되도록 함
    setTimeout(() => {
      setShowSearchResults(false);
    }, 200);
  };

  const handleBack = () => {
    window.location.reload();
  };

  const handleSaveTodo = (todo: any) => {
    const newTodo = {
      id: Date.now().toString(),
      title: todo.title || "새로운 할 일",
      time: todo.time || "09:00",
      duration: 60,
      completed: false,
      category: todo.category || "기타",
    };

    setTodos((prev) =>
      [...prev, newTodo].sort((a, b) => {
        // 하루종일 일정은 맨 위에 (빈 문자열이 먼저 오도록)
        if (!a.time && b.time) return -1;
        if (a.time && !b.time) return 1;
        return (a.time || '').localeCompare(b.time || '');
      })
    );
    toast.success("일정이 추가되었습니다.");
  };

  const handleSaveDetailedTodo = async (formData: TodoFormData) => {
    // Calculate duration from start and end time (only if not all day)
    let duration = 60; // 기본값
    if (!formData.isAllDay && formData.startTime && formData.endTime) {
      try {
        const [startHours, startMinutes] = formData.startTime.split(':').map(Number);
        const [endHours, endMinutes] = formData.endTime.split(':').map(Number);
        duration = (endHours * 60 + endMinutes) - (startHours * 60 + startMinutes);
        if (duration <= 0) duration = 60; // 최소 1시간
      } catch (e) {
        duration = 60;
      }
    }

    try {
      if (editingTodoId) {
        console.log("일정 수정 시작:", editingTodoId, formData);
        // 수정 모드 - API 호출
        // 기존 일정 정보 가져오기
        const existingTodo = todos.find(t => t.id === editingTodoId);

        // Google Calendar 이벤트는 수정할 수 없음 (DB에 저장되지 않음)
        if (existingTodo?.source === 'google_calendar' || existingTodo?.googleCalendarEventId) {
          toast.error("Google Calendar에서 가져온 일정은 수정할 수 없습니다. Google Calendar에서 직접 수정해주세요.");
          setEditingTodoId(null);
          return;
        }

        // 날짜 형식 정규화 함수
        const normalizeDate = (date: any): string => {
          if (typeof date === 'string') {
            return date;
          } else if (date && typeof date === 'object' && 'getFullYear' in date) {
            const d = date as Date;
            return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
          } else {
            return String(date || '');
          }
        };

        // 날짜 형식 정규화
        const newDateStr = normalizeDate(formData.date);
        const newEndDateStr = formData.endDate && formData.endDate !== formData.date
          ? normalizeDate(formData.endDate)
          : null;

        // all_day가 true일 때는 start_time과 end_time을 null로 설정
        // 알림 설정값: 수정하지 않으면 기존 값 유지, 수정하면 새 값 사용
        const notificationReminders = formData.hasNotification && formData.notificationReminders && formData.notificationReminders.length > 0
          ? formData.notificationReminders.map(r => ({ value: r.value, unit: r.unit }))
          : (formData.hasNotification && existingTodo?.notificationReminders && existingTodo.notificationReminders.length > 0
            ? existingTodo.notificationReminders.map((r: any) => ({ value: r.value, unit: r.unit }))
            : []);

        const todoData: any = {
          title: formData.title,
          description: formData.memo || "",
          memo: formData.memo || "",
          location: formData.location || "",
          date: newDateStr, // 시작 날짜는 항상 전송 (사용자가 변경할 수 있도록)
          end_date: newEndDateStr || undefined, // 종료 날짜 (기간 수정 가능)
          all_day: formData.isAllDay,
          category: formData.category,
          status: existingTodo?.completed ? 'completed' : 'pending',
          has_notification: formData.hasNotification,
          notification_times: formData.alarmTimes || [], // 구버전 호환
          notification_reminders: notificationReminders,
          repeat_type: formData.repeatType || "none",
          repeat_end_date: formData.repeatType === 'custom'
            ? (formData.customRepeatEndType === 'date' ? formData.customRepeatEndDate :
              (formData.customRepeatEndType === 'count' ? undefined : formData.repeatEndDate || undefined))
            : (formData.repeatEndDate || undefined),
          repeat_pattern: formData.repeatType === 'custom' ? {
            freq: formData.customRepeatUnit || 'days',
            interval: formData.customRepeatInterval || 1,
            days: formData.customRepeatDays || [],
            endType: formData.customRepeatEndType || 'never',
            endDate: formData.customRepeatEndType === 'date' ? formData.customRepeatEndDate : undefined,
            count: formData.customRepeatEndType === 'count' ? formData.customRepeatCount : undefined,
          } : (formData.repeatPattern || undefined),
          checklist_items: formData.checklistItems.filter(item => item.trim() !== ''),
          family_member_ids: formData.assignedMemberIds && formData.assignedMemberIds.length > 0 ? formData.assignedMemberIds : undefined,
        };

        // all_day가 false일 때만 start_time과 end_time 설정
        // 빈 문자열이나 "24:00" 같은 잘못된 값은 null로 변환
        if (!formData.isAllDay && formData.startTime && formData.endTime) {
          // 빈 문자열이나 유효하지 않은 시간은 null로 설정
          const startTime = formData.startTime.trim() === '' || formData.startTime === '24:00' ? null : formData.startTime;
          const endTime = formData.endTime.trim() === '' || formData.endTime === '24:00' ? null : formData.endTime;
          todoData.start_time = startTime;
          todoData.end_time = endTime;
        } else {
          // all_day가 true이거나 시간이 없으면 null로 설정
          todoData.start_time = null;
          todoData.end_time = null;
        }

        console.log("일정 수정 데이터:", todoData);
        console.log("일정 수정 데이터 JSON:", JSON.stringify(todoData, null, 2));

        try {
          const response = await apiClient.updateTodo(editingTodoId, todoData);
          console.log("일정 수정 응답:", response);

          if (response && response.data) {
            // 날짜 형식 정규화
            const normalizedDate = normalizeDate(response.data.date || formData.date);

            // 응답에서 종료 날짜 가져오기
            let normalizedEndDate = newEndDateStr;
            if (response.data.end_date) {
              if (response.data.end_date instanceof Date) {
                const year = response.data.end_date.getFullYear();
                const month = response.data.end_date.getMonth() + 1;
                const day = response.data.end_date.getDate();
                normalizedEndDate = `${year}-${String(month).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
              } else if (typeof response.data.end_date === 'string') {
                normalizedEndDate = response.data.end_date;
              }
            }

            // 응답에서 알림 정보 가져오기
            let notificationReminders: Array<{ value: number; unit: 'minutes' | 'hours' | 'days' | 'weeks' }> = [];
            if (response.data.notification_reminders) {
              try {
                const parsed = typeof response.data.notification_reminders === 'string'
                  ? JSON.parse(response.data.notification_reminders)
                  : response.data.notification_reminders;
                if (Array.isArray(parsed)) {
                  notificationReminders = parsed.map((r: any) => ({
                    value: Number(r.value) || 30,
                    unit: r.unit || 'minutes'
                  }));
                }
              } catch (e) {
                console.error('Failed to parse notification_reminders from response:', e);
                // 파싱 실패 시 formData 사용
                notificationReminders = formData.notificationReminders || [];
              }
            } else {
              // 응답에 없으면 formData 사용
              notificationReminders = formData.notificationReminders || [];
            }

            // family_member_ids 파싱
            let memberId: string | undefined;
            let assignedMemberIds: string[] = [];
            if (response.data.family_member_ids) {
              try {
                const memberIds = typeof response.data.family_member_ids === 'string'
                  ? JSON.parse(response.data.family_member_ids)
                  : response.data.family_member_ids;
                if (Array.isArray(memberIds)) {
                  assignedMemberIds = memberIds;
                  memberId = memberIds.length > 0 ? memberIds[0] : undefined;
                } else {
                  assignedMemberIds = memberIds ? [memberIds] : [];
                  memberId = memberIds || undefined;
                }
              } catch (e) {
                console.error('Failed to parse family_member_ids from response:', e);
                assignedMemberIds = formData.assignedMemberIds || [];
                memberId = formData.assignedMemberIds && formData.assignedMemberIds.length > 0 ? formData.assignedMemberIds[0] : undefined;
              }
            } else {
              assignedMemberIds = formData.assignedMemberIds || [];
              memberId = formData.assignedMemberIds && formData.assignedMemberIds.length > 0 ? formData.assignedMemberIds[0] : undefined;
            }

            const updatedTodo = {
              id: editingTodoId,
              title: formData.title,
              // 하루종일 일정은 time을 빈 문자열로 설정
              time: formData.isAllDay ? '' : (formData.startTime || "09:00"),
              duration: duration > 0 ? duration : 60,
              completed: response.data.status === 'completed' || todos.find(t => t.id === editingTodoId)?.completed || false,
              category: formData.category,
              date: normalizedDate,
              endDate: normalizedEndDate || undefined,  // 종료 날짜 추가
              startTime: formData.isAllDay ? undefined : formData.startTime,
              endTime: formData.isAllDay ? undefined : formData.endTime,
              isAllDay: formData.isAllDay,
              memo: formData.memo || "",
              location: formData.location || "",
              hasNotification: response.data.has_notification !== undefined ? response.data.has_notification : formData.hasNotification,
              alarmTimes: response.data.notification_times ? (typeof response.data.notification_times === 'string' ? JSON.parse(response.data.notification_times) : response.data.notification_times) : formData.alarmTimes,
              notificationReminders: notificationReminders, // 응답에서 가져온 알림 리마인더
              repeatType: formData.repeatType,
              checklistItems: formData.checklistItems.filter(item => item.trim() !== ''),
              postponeToNextDay: formData.postponeToNextDay,
              memberId: memberId, // 담당 프로필 ID
              assignedMemberIds: assignedMemberIds, // 담당 프로필 ID 배열 저장
              source: 'always_plan' as const, // 수정된 일정임을 명시
            };

            // 반복 설정이 변경된 경우, 모든 일정을 다시 로드
            const oldRepeatType = existingTodo?.repeatType || "none";
            const newRepeatType = formData.repeatType || "none";

            if (oldRepeatType !== newRepeatType || (formData.repeatType && formData.repeatType !== 'none')) {
              console.log('[일정 수정] 반복 설정 변경됨:', oldRepeatType, '->', newRepeatType, ', 모든 일정 다시 로드');
              // 잠시 후 todos를 다시 로드 (백엔드에서 반복 일정 생성 완료 후)
              setTimeout(async () => {
                try {
                  const todosResponse = await apiClient.getTodos();
                  if (todosResponse.data && Array.isArray(todosResponse.data)) {
                    const formattedTodos = todosResponse.data.map((todo: any) => {
                      // duration 계산
                      let duration = 60;
                      if (todo.start_time && todo.end_time) {
                        const [startHours, startMinutes] = todo.start_time.split(':').map(Number);
                        const [endHours, endMinutes] = todo.end_time.split(':').map(Number);
                        const startTotal = startHours * 60 + startMinutes;
                        const endTotal = endHours * 60 + endMinutes;
                        duration = endTotal - startTotal;
                      }

                      // end_date 파싱
                      let endDate: string | undefined = undefined;
                      if (todo.end_date) {
                        if (todo.end_date instanceof Date) {
                          const year = todo.end_date.getFullYear();
                          const month = todo.end_date.getMonth() + 1;
                          const day = todo.end_date.getDate();
                          endDate = `${year}-${String(month).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
                        } else if (typeof todo.end_date === 'string') {
                          endDate = todo.end_date;
                        }
                      }

                      // notification_reminders 파싱
                      let notificationReminders: Array<{ value: number; unit: 'minutes' | 'hours' | 'days' | 'weeks' }> = [];
                      if (todo.notification_reminders) {
                        try {
                          const parsed = typeof todo.notification_reminders === 'string'
                            ? JSON.parse(todo.notification_reminders)
                            : todo.notification_reminders;
                          if (Array.isArray(parsed)) {
                            notificationReminders = parsed.map((r: any) => ({
                              value: Number(r.value) || 30,
                              unit: r.unit || 'minutes'
                            }));
                          }
                        } catch (e) {
                          console.error('Failed to parse notification_reminders:', e);
                        }
                      }

                      // repeat_end_date 파싱
                      let repeatEndDate: string | undefined = undefined;
                      if (todo.repeat_end_date) {
                        if (todo.repeat_end_date instanceof Date) {
                          const year = todo.repeat_end_date.getFullYear();
                          const month = todo.repeat_end_date.getMonth() + 1;
                          const day = todo.repeat_end_date.getDate();
                          repeatEndDate = `${year}-${String(month).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
                        } else if (typeof todo.repeat_end_date === 'string') {
                          repeatEndDate = todo.repeat_end_date;
                        }
                      }

                      // repeat_pattern 파싱
                      let repeatPattern: any = undefined;
                      if (todo.repeat_pattern) {
                        try {
                          repeatPattern = typeof todo.repeat_pattern === 'string'
                            ? JSON.parse(todo.repeat_pattern)
                            : todo.repeat_pattern;
                        } catch (e) {
                          console.error('Failed to parse repeat_pattern:', e);
                        }
                      }

                      // family_member_ids 파싱
                      let memberId: string | undefined;
                      let assignedMemberIds: string[] = [];
                      if (todo.family_member_ids) {
                        try {
                          const memberIds = typeof todo.family_member_ids === 'string'
                            ? JSON.parse(todo.family_member_ids)
                            : todo.family_member_ids;
                          if (Array.isArray(memberIds)) {
                            assignedMemberIds = memberIds;
                            memberId = memberIds.length > 0 ? memberIds[0] : undefined;
                          } else {
                            assignedMemberIds = memberIds ? [memberIds] : [];
                            memberId = memberIds || undefined;
                          }
                        } catch (e) {
                          console.error('Failed to parse family_member_ids:', e);
                        }
                      }

                      return {
                        id: todo.id,
                        title: todo.title || '',
                        time: todo.start_time || "09:00",
                        duration: duration > 0 ? duration : 60,
                        completed: todo.status === 'completed',
                        category: todo.category || "기타",
                        date: todo.date ? (typeof todo.date === 'string' ? todo.date : todo.date.split('T')[0]) : undefined,
                        endDate: endDate,
                        startTime: todo.start_time,
                        endTime: todo.end_time,
                        isAllDay: todo.all_day || false,
                        memo: todo.memo || "",
                        location: todo.location || "",
                        hasNotification: todo.has_notification || false,
                        alarmTimes: todo.notification_times ? (typeof todo.notification_times === 'string' ? JSON.parse(todo.notification_times) : todo.notification_times) : [],
                        notificationReminders: notificationReminders,
                        repeatType: todo.repeat_type || "none",
                        repeatEndDate: repeatEndDate,
                        repeatPattern: repeatPattern,
                        checklistItems: todo.checklist_items?.map((item: any) => item.text || item) || [],
                        memberId: memberId,
                        assignedMemberIds: assignedMemberIds, // 담당 프로필 ID 배열 저장
                        isRoutine: false,
                        source: 'always_plan' as const,
                        googleCalendarEventId: todo.google_calendar_event_id || undefined,
                        bulkSynced: todo.bulk_synced || false,
                        todoGroupId: todo.todo_group_id || undefined,
                      };
                    });
                    setTodos(formattedTodos);
                    console.log('[일정 수정] 반복 일정 포함 모든 일정 로드 완료:', formattedTodos.length, '개');
                  }
                } catch (error) {
                  console.error('[일정 수정] 반복 일정 로드 실패:', error);
                }
              }, 500); // 0.5초 후 다시 로드 (백엔드에서 반복 일정 생성 완료 대기)

              if (formData.repeatType && formData.repeatType !== 'none') {
                toast.success("일정이 수정되었습니다. 반복 일정이 생성되었습니다.");
              } else {
                toast.success("일정이 수정되었습니다.");
              }
            } else {
              setTodos((prev) =>
                prev.map(t => t.id === editingTodoId ? updatedTodo : t)
                  .sort((a, b) => {
                    // 날짜와 시간으로 정렬
                    if (a.date !== b.date) {
                      return (a.date || '').localeCompare(b.date || '');
                    }
                    // 하루종일 일정은 맨 위에 (빈 문자열이 먼저 오도록)
                    if (!a.time && b.time) return -1;
                    if (a.time && !b.time) return 1;
                    return (a.time || '').localeCompare(b.time || '');
                  })
              );
              toast.success("일정이 수정되었습니다.");
            }
            setEditingTodoId(null);
          } else {
            console.error("응답 데이터 없음:", response);
            toast.error("일정 수정에 실패했습니다. 응답 데이터가 없습니다.");
          }
        } catch (updateError: any) {
          console.error("일정 수정 API 에러:", updateError);
          if (updateError.response?.status === 404) {
            toast.error("일정을 찾을 수 없습니다. 이미 삭제되었을 수 있습니다.");
          } else {
            toast.error(`일정 수정에 실패했습니다: ${updateError.response?.data?.detail || updateError.message}`);
          }
          throw updateError;
        }
      } else {
        console.log("일정 추가 시작:", formData);

        // 날짜 형식 정규화 함수
        const normalizeDate = (date: any): string => {
          if (typeof date === 'string') {
            return date;
          } else if (date && typeof date === 'object' && 'getFullYear' in date) {
            const d = date as Date;
            return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
          } else {
            return String(date || '');
          }
        };

        // 시작 날짜와 종료 날짜 정규화
        const startDate = normalizeDate(formData.date);
        const endDate = formData.endDate && formData.endDate !== startDate ? normalizeDate(formData.endDate) : null;

        // 기간 일정을 하나의 일정으로 생성 (시작날짜/시간에서 종료날짜/시간까지)
        const todoData: any = {
          title: formData.title,
          description: formData.memo || "",
          memo: formData.memo || "",
          location: formData.location || "",
          date: startDate,  // 시작 날짜
          end_date: endDate,  // 종료 날짜 (기간 일정인 경우)
          // 하루종일 일정은 start_time과 end_time을 null로 설정
          start_time: formData.isAllDay ? null : (formData.startTime || null),
          end_time: formData.isAllDay ? null : (formData.endTime || null),
          all_day: formData.isAllDay,
          category: formData.category,
          status: 'pending',
          has_notification: formData.hasNotification,
          notification_times: formData.alarmTimes || [], // 구버전 호환
          notification_reminders: formData.notificationReminders && formData.notificationReminders.length > 0
            ? formData.notificationReminders.map(r => ({ value: r.value, unit: r.unit }))
            : [],
          repeat_type: formData.repeatType || "none",
          repeat_end_date: formData.repeatType === 'custom'
            ? (formData.customRepeatEndType === 'date' ? formData.customRepeatEndDate :
              (formData.customRepeatEndType === 'count' ? undefined : formData.repeatEndDate || null))
            : (formData.repeatEndDate || null),
          repeat_pattern: formData.repeatType === 'custom' ? {
            freq: formData.customRepeatUnit || 'days',
            interval: formData.customRepeatInterval || 1,
            days: formData.customRepeatDays || [],
            endType: formData.customRepeatEndType || 'never',
            endDate: formData.customRepeatEndType === 'date' ? formData.customRepeatEndDate : undefined,
            count: formData.customRepeatEndType === 'count' ? formData.customRepeatCount : undefined,
          } : (formData.repeatPattern || null),
          checklist_items: formData.checklistItems.filter(item => item.trim() !== ''),
          family_member_ids: formData.assignedMemberIds && formData.assignedMemberIds.length > 0 ? formData.assignedMemberIds : undefined,
        };

        console.log(`일정 추가: ${startDate}${endDate ? ` ~ ${endDate}` : ''} (하나의 일정으로 생성)`);
        console.log("일정 추가 데이터:", todoData);

        try {
          const response = await apiClient.createTodo(todoData);
          console.log("일정 추가 응답:", response);

          if (response && response.data) {
            // API 응답에서 날짜 형식 확인 및 변환
            let todoDate = startDate;
            if (response.data.date) {
              if (response.data.date instanceof Date) {
                const year = response.data.date.getFullYear();
                const month = response.data.date.getMonth() + 1;
                const day = response.data.date.getDate();
                todoDate = `${year}-${String(month).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
              } else if (typeof response.data.date === 'string') {
                todoDate = response.data.date;
              }
            }

            let todoEndDate: string | undefined = endDate || undefined;
            if (response.data.end_date) {
              if (response.data.end_date instanceof Date) {
                const year = response.data.end_date.getFullYear();
                const month = response.data.end_date.getMonth() + 1;
                const day = response.data.end_date.getDate();
                todoEndDate = `${year}-${String(month).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
              } else if (typeof response.data.end_date === 'string') {
                todoEndDate = response.data.end_date;
              }
            } else {
              // API 응답에 end_date가 없으면 null로 설정
              todoEndDate = undefined;
            }

            // notification_reminders 파싱 (API 응답에서 받은 데이터 사용)
            let notificationReminders: Array<{ value: number; unit: 'minutes' | 'hours' | 'days' | 'weeks' }> = [];
            if (response.data.notification_reminders) {
              try {
                const parsed = typeof response.data.notification_reminders === 'string'
                  ? JSON.parse(response.data.notification_reminders)
                  : response.data.notification_reminders;
                if (Array.isArray(parsed)) {
                  notificationReminders = parsed.map((r: any) => ({
                    value: Number(r.value) || 30,
                    unit: r.unit || 'minutes'
                  }));
                }
              } catch (e) {
                console.error('Failed to parse notification_reminders:', e);
                // 폼 데이터에서 가져오기
                notificationReminders = formData.notificationReminders || [];
              }
            } else {
              // API 응답에 없으면 폼 데이터에서 가져오기
              notificationReminders = formData.notificationReminders || [];
            }

            // repeat_end_date 파싱
            let repeatEndDate: string | undefined = undefined;
            if (response.data.repeat_end_date) {
              if (response.data.repeat_end_date instanceof Date) {
                const year = response.data.repeat_end_date.getFullYear();
                const month = response.data.repeat_end_date.getMonth() + 1;
                const day = response.data.repeat_end_date.getDate();
                repeatEndDate = `${year}-${String(month).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
              } else if (typeof response.data.repeat_end_date === 'string') {
                repeatEndDate = response.data.repeat_end_date;
              }
            } else {
              repeatEndDate = formData.repeatEndDate;
            }

            // repeat_pattern 파싱
            let repeatPattern: any = undefined;
            if (response.data.repeat_pattern) {
              try {
                repeatPattern = typeof response.data.repeat_pattern === 'string'
                  ? JSON.parse(response.data.repeat_pattern)
                  : response.data.repeat_pattern;
              } catch (e) {
                console.error('Failed to parse repeat_pattern:', e);
                repeatPattern = formData.repeatPattern;
              }
            } else {
              repeatPattern = formData.repeatPattern;
            }

            // family_member_ids 파싱
            let memberId: string | undefined;
            let assignedMemberIds: string[] = [];
            if (response.data.family_member_ids) {
              try {
                const memberIds = typeof response.data.family_member_ids === 'string'
                  ? JSON.parse(response.data.family_member_ids)
                  : response.data.family_member_ids;
                if (Array.isArray(memberIds)) {
                  assignedMemberIds = memberIds;
                  memberId = memberIds.length > 0 ? memberIds[0] : undefined;
                } else {
                  assignedMemberIds = memberIds ? [memberIds] : [];
                  memberId = memberIds || undefined;
                }
              } catch (e) {
                console.error('Failed to parse family_member_ids from response:', e);
                assignedMemberIds = formData.assignedMemberIds || [];
                memberId = formData.assignedMemberIds && formData.assignedMemberIds.length > 0 ? formData.assignedMemberIds[0] : undefined;
              }
            } else {
              assignedMemberIds = formData.assignedMemberIds || [];
              memberId = formData.assignedMemberIds && formData.assignedMemberIds.length > 0 ? formData.assignedMemberIds[0] : undefined;
            }

            const newTodo = {
              id: response.data.id,
              title: formData.title,
              // 하루종일 일정은 time을 빈 문자열로 설정
              time: formData.isAllDay ? '' : (formData.startTime || "09:00"),
              duration: duration > 0 ? duration : 60,
              completed: false,
              category: formData.category,
              date: todoDate,
              endDate: todoEndDate,  // 종료 날짜 추가
              startTime: formData.isAllDay ? undefined : formData.startTime,
              endTime: formData.isAllDay ? undefined : formData.endTime,
              isAllDay: formData.isAllDay,
              memo: formData.memo || "",
              location: formData.location || "",
              hasNotification: formData.hasNotification,
              alarmTimes: formData.alarmTimes,
              notificationReminders: notificationReminders, // 새로운 알림 형식
              repeatType: formData.repeatType,
              repeatEndDate: repeatEndDate, // 반복 종료 날짜
              repeatPattern: repeatPattern, // 반복 패턴
              checklistItems: formData.checklistItems.filter(item => item.trim() !== ''),
              postponeToNextDay: formData.postponeToNextDay,
              memberId: memberId, // 담당 프로필 ID 추가
              assignedMemberIds: assignedMemberIds, // 담당 프로필 ID 배열 저장
              isRoutine: false,
              source: 'always_plan' as const,
              todoGroupId: response.data.todo_group_id, // 그룹 ID 저장
            };

            // 생성된 Todo를 상태에 추가
            console.log('[일정 추가] newTodo 객체:', newTodo);
            setTodos((prev) => {
              const updated = [...prev, newTodo];
              // 날짜와 시간으로 정렬
              const sorted = updated.sort((a, b) => {
                if (a.date !== b.date) {
                  return (a.date || '').localeCompare(b.date || '');
                }
                // 하루종일 일정은 맨 위에 (빈 문자열이 먼저 오도록)
                if (!a.time && b.time) return -1;
                if (a.time && !b.time) return 1;
                return (a.time || '').localeCompare(b.time || '');
              });
              console.log('[일정 추가] 상태 업데이트 후 todos 개수:', sorted.length);
              console.log('[일정 추가] 새로 추가된 일정:', sorted.find(t => t.id === newTodo.id));
              return sorted;
            });

            // 반복 일정이 생성된 경우, 모든 일정을 다시 로드
            if (formData.repeatType && formData.repeatType !== 'none') {
              console.log('[일정 추가] 반복 일정이 생성되었으므로 모든 일정을 다시 로드합니다.');
              // 잠시 후 todos를 다시 로드 (백엔드에서 반복 일정 생성 완료 후)
              setTimeout(async () => {
                try {
                  const todosResponse = await apiClient.getTodos();
                  if (todosResponse.data && Array.isArray(todosResponse.data)) {
                    const formattedTodos = todosResponse.data.map((todo: any) => {
                      // duration 계산
                      let duration = 60;
                      if (todo.start_time && todo.end_time) {
                        const [startHours, startMinutes] = todo.start_time.split(':').map(Number);
                        const [endHours, endMinutes] = todo.end_time.split(':').map(Number);
                        const startTotal = startHours * 60 + startMinutes;
                        const endTotal = endHours * 60 + endMinutes;
                        duration = endTotal - startTotal;
                      }

                      // end_date 파싱
                      let endDate: string | undefined = undefined;
                      if (todo.end_date) {
                        if (todo.end_date instanceof Date) {
                          const year = todo.end_date.getFullYear();
                          const month = todo.end_date.getMonth() + 1;
                          const day = todo.end_date.getDate();
                          endDate = `${year}-${String(month).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
                        } else if (typeof todo.end_date === 'string') {
                          endDate = todo.end_date;
                        }
                      }

                      // notification_reminders 파싱
                      let notificationReminders: Array<{ value: number; unit: 'minutes' | 'hours' | 'days' | 'weeks' }> = [];
                      if (todo.notification_reminders) {
                        try {
                          const parsed = typeof todo.notification_reminders === 'string'
                            ? JSON.parse(todo.notification_reminders)
                            : todo.notification_reminders;
                          if (Array.isArray(parsed)) {
                            notificationReminders = parsed.map((r: any) => ({
                              value: Number(r.value) || 30,
                              unit: r.unit || 'minutes'
                            }));
                          }
                        } catch (e) {
                          console.error('Failed to parse notification_reminders:', e);
                        }
                      }

                      // repeat_end_date 파싱
                      let repeatEndDate: string | undefined = undefined;
                      if (todo.repeat_end_date) {
                        if (todo.repeat_end_date instanceof Date) {
                          const year = todo.repeat_end_date.getFullYear();
                          const month = todo.repeat_end_date.getMonth() + 1;
                          const day = todo.repeat_end_date.getDate();
                          repeatEndDate = `${year}-${String(month).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
                        } else if (typeof todo.repeat_end_date === 'string') {
                          repeatEndDate = todo.repeat_end_date;
                        }
                      }

                      // repeat_pattern 파싱
                      let repeatPattern: any = undefined;
                      if (todo.repeat_pattern) {
                        try {
                          repeatPattern = typeof todo.repeat_pattern === 'string'
                            ? JSON.parse(todo.repeat_pattern)
                            : todo.repeat_pattern;
                        } catch (e) {
                          console.error('Failed to parse repeat_pattern:', e);
                        }
                      }

                      // family_member_ids 파싱
                      let memberId: string | undefined;
                      if (todo.family_member_ids) {
                        try {
                          const memberIds = typeof todo.family_member_ids === 'string'
                            ? JSON.parse(todo.family_member_ids)
                            : todo.family_member_ids;
                          if (Array.isArray(memberIds) && memberIds.length > 0) {
                            memberId = memberIds[0];
                          }
                        } catch (e) {
                          console.error('Failed to parse family_member_ids:', e);
                        }
                      }

                      return {
                        id: todo.id,
                        title: todo.title || '',
                        time: todo.start_time || "09:00",
                        duration: duration > 0 ? duration : 60,
                        completed: todo.status === 'completed',
                        category: todo.category || "기타",
                        date: todo.date ? (typeof todo.date === 'string' ? todo.date : todo.date.split('T')[0]) : undefined,
                        endDate: endDate,
                        startTime: todo.start_time,
                        endTime: todo.end_time,
                        isAllDay: todo.all_day || false,
                        memo: todo.memo || "",
                        location: todo.location || "",
                        hasNotification: todo.has_notification || false,
                        alarmTimes: todo.notification_times ? (typeof todo.notification_times === 'string' ? JSON.parse(todo.notification_times) : todo.notification_times) : [],
                        notificationReminders: notificationReminders,
                        repeatType: todo.repeat_type || "none",
                        repeatEndDate: repeatEndDate,
                        repeatPattern: repeatPattern,
                        checklistItems: todo.checklist_items?.map((item: any) => item.text || item) || [],
                        memberId: memberId,
                        isRoutine: false,
                        source: 'always_plan' as const,
                        googleCalendarEventId: todo.google_calendar_event_id || undefined,
                        bulkSynced: todo.bulk_synced || false,
                        todoGroupId: todo.todo_group_id || undefined,
                      };
                    });
                    setTodos(formattedTodos);
                    console.log('[일정 추가] 반복 일정 포함 모든 일정 로드 완료:', formattedTodos.length, '개');
                  }
                } catch (error) {
                  console.error('[일정 추가] 반복 일정 로드 실패:', error);
                }
              }, 500); // 0.5초 후 다시 로드 (백엔드에서 반복 일정 생성 완료 대기)

              if (endDate) {
                toast.success(`일정이 생성되었습니다. (${startDate} ~ ${endDate})`);
              } else {
                toast.success("일정이 추가되었습니다. 반복 일정이 생성되었습니다.");
              }
            } else {
              if (endDate) {
                toast.success(`일정이 생성되었습니다. (${startDate} ~ ${endDate})`);
              } else {
                toast.success("일정이 추가되었습니다.");
              }
            }
          } else {
            toast.error("일정 추가에 실패했습니다.");
          }
        } catch (error: any) {
          console.error("일정 추가 실패:", error);
          toast.error(`일정 추가에 실패했습니다: ${error.response?.data?.detail || error.message || "알 수 없는 오류"}`);
        }

        // 모달 닫기 및 입력값 초기화
        setEditingTodoId(null);
        setExtractedText("");
        setExtractedTodoInfo(null);
      }
    } catch (error: any) {
      console.error("일정 추가 API 에러:", error);
      console.error("에러 응답:", error.response);
      console.error("에러 데이터:", error.response?.data);
      toast.error(`일정 저장 실패: ${error.response?.data?.detail || error.message || "알 수 없는 오류"}`);
    }
  };

  const toggleTodoComplete = async (id: string) => {
    try {
      const todo = todos.find(t => t.id === id);
      if (todo) {
        const newStatus = todo.completed ? 'pending' : 'completed';
        console.log("일정 상태 변경 시작:", id, newStatus);
        const response = await apiClient.updateTodo(id, { status: newStatus });
        console.log("일정 상태 변경 응답:", response);

        if (response && response.data) {
          setTodos((prev) =>
            prev.map((t) =>
              t.id === id ? { ...t, completed: !t.completed } : t
            )
          );
        } else {
          console.error("응답 데이터 없음:", response);
          toast.error("일정 상태 변경에 실패했습니다. 응답 데이터가 없습니다.");
        }
      }
    } catch (error: any) {
      console.error("일정 상태 변경 실패:", error);
      console.error("에러 상세:", error.response?.data || error.message);
      toast.error(`일정 상태 변경에 실패했습니다: ${error.response?.data?.detail || error.message || "알 수 없는 오류"}`);
    }
  };

  const deleteTodo = async (id: string) => {
    try {
      console.log("일정 삭제 시작:", id);

      // 삭제할 일정 찾기 (최신 상태에서 찾기)
      const todoToDelete = todos.find(t => t.id === id);
      if (!todoToDelete) {
        console.warn("삭제할 일정을 찾을 수 없습니다:", id);
        toast.error("일정을 찾을 수 없습니다.");
        return;
      }

      // Google Calendar 이벤트인 경우 Google Calendar에서 삭제
      if (todoToDelete.source === 'google_calendar' || todoToDelete.googleCalendarEventId) {
        const eventId = todoToDelete.googleCalendarEventId || todoToDelete.id;
        console.log("Google Calendar 이벤트 삭제 시도:", eventId);

        try {
          // Google Calendar 이벤트 삭제를 위한 API 호출
          const response = await apiClient.deleteGoogleCalendarEvent(eventId);
          console.log("Google Calendar 이벤트 삭제 응답:", response);

          if (response && response.data?.success) {
            // 프론트엔드에서 제거
            setTodos((prev) => prev.filter((todo) => todo.id !== id));
            toast.success("Google Calendar 이벤트가 삭제되었습니다.");
          } else {
            throw new Error("삭제 응답이 성공이 아닙니다.");
          }
          return;
        } catch (error: any) {
          console.error("Google Calendar 이벤트 삭제 실패:", error);
          toast.error(`Google Calendar 이벤트 삭제에 실패했습니다: ${error.response?.data?.detail || error.message}`);
          return;
        }
      }

      // Always Plan 일정인 경우 백엔드에 삭제 요청
      // 같은 그룹의 모든 일정 찾기
      const todosToDelete: TodoItem[] = [];
      if (todoToDelete.todoGroupId) {
        // 같은 그룹의 모든 일정 찾기
        const groupTodos = todos.filter(t => t.todoGroupId === todoToDelete.todoGroupId);
        todosToDelete.push(...groupTodos);
        console.log(`같은 그룹의 일정 ${groupTodos.length}개 발견: todoGroupId=${todoToDelete.todoGroupId}`);
      } else {
        // 그룹 ID가 없으면 현재 일정만 삭제
        todosToDelete.push(todoToDelete);
      }

      // 백엔드에 삭제 요청 (첫 번째 일정 ID로 삭제하면 백엔드에서 같은 그룹의 모든 일정 삭제)
      try {
        const response = await apiClient.deleteTodo(id);
        console.log("일정 삭제 응답:", response);
        console.log("일정 삭제 응답 상태:", response?.status);

        // API 호출 성공 여부 확인 (204 No Content는 응답 본문이 없을 수 있음)
        if (response && (response.status === 204 || response.status === 200)) {
          // 프론트엔드 상태에서 제거 (성공 후에만 제거)
          setTodos((prev) => {
            const filtered = prev.filter((todo) => !todosToDelete.some(td => td.id === todo.id));
            console.log(`프론트엔드에서 일정 ${todosToDelete.length}개 제거 완료, 남은 일정 수:`, filtered.length);
            return filtered;
          });

          // 패널 닫기 및 상태 초기화
          setSelectedTodoForDetail(null);
          setEditingTodoId(null);
          setShowAddTodoModal(false); // 혹시 열려있다면 닫기

          console.log("백엔드 삭제 성공 확인됨");
          if (todosToDelete.length > 1) {
            toast.success(`${todosToDelete.length}개 날짜의 일정이 모두 삭제되었습니다.`);
          } else {
            toast.success("일정이 삭제되었습니다.");
          }
        } else {
          console.error("일정 삭제 실패: 예상치 못한 응답", response);
          toast.error("일정 삭제에 실패했습니다. 응답을 확인할 수 없습니다.");
        }
      } catch (error: any) {
        console.error("일정 삭제 실패:", error);
        console.error("에러 상세:", error.response?.data || error.message);
        console.error("에러 상태:", error.response?.status);

        // 404 에러는 이미 삭제된 것으로 간주하고 프론트엔드에서 제거
        if (error.response?.status === 404) {
          console.log("일정이 이미 삭제되었거나 존재하지 않음. 프론트엔드에서 제거합니다.");
          setTodos((prev) => prev.filter((todo) => !todosToDelete.some(td => td.id === todo.id)));

          // 패널 닫기 및 상태 초기화
          setSelectedTodoForDetail(null);
          setEditingTodoId(null);
          setShowAddTodoModal(false);

          toast.success("일정이 삭제되었습니다.");
        } else {
          toast.error(`일정 삭제에 실패했습니다: ${error.response?.data?.detail || error.message || "알 수 없는 오류"}`);
        }
      }
    } catch (error: any) {
      console.error("일정 삭제 처리 중 오류:", error);
      toast.error(`일정 삭제 중 오류가 발생했습니다: ${error.message || "알 수 없는 오류"}`);
    }
  };

  const getCategoryColor = (category: string) => {
    const colors: { [key: string]: string } = {
      공부: "bg-[#E0F2FE] border-l-[#0EA5E9]",
      업무: "bg-[#F3E8FF] border-l-[#A855F7]",
      약속: "bg-[#FCE7F3] border-l-[#EC4899]",
      생활: "bg-[#D1FAE5] border-l-[#10B981]",
      건강: "bg-[#FFF0EB] border-l-[#FF9B82]",
      구글: "bg-[#E8F5E9] border-l-[#00085c]",
      기타: "bg-[#FEF3C7] border-l-[#F59E0B]",
    };
    return colors[category] || colors["기타"];
  };

  /**
   * 사용자 추가/수정 핸들러
   */
  const [editingMemberId, setEditingMemberId] = useState<string | null>(null);

  const handleSaveMember = async (member: any) => {
    try {
      if (editingMemberId) {
        console.log("가족 구성원 수정 시작:", editingMemberId, member);

        // "나" 항목(id가 "me")인 경우 사용자 정보 업데이트
        if (editingMemberId === "me") {
          const userData = {
            name: member.name,
            avatar_emoji: member.emoji,
          };

          console.log("사용자 정보 수정 데이터:", userData);
          const userResponse = await apiClient.updateUser(userData);
          console.log("사용자 정보 수정 응답:", userResponse);

          if (userResponse && userResponse.data) {
            setUserName(member.name);
            setSelectedEmoji(member.emoji);
            setFamilyMembers((prev) =>
              prev.map((m) =>
                m.id === "me"
                  ? {
                    ...m,
                    name: member.name || m.name,
                    emoji: member.emoji || m.emoji,
                  }
                  : m
              )
            );
            toast.success(`${member.name}님이 수정되었습니다!`);
            setEditingMemberId(null);
            setShowMemberAddSheet(false);
          } else {
            console.error("응답 데이터 없음:", userResponse);
            toast.error("사용자 정보 수정에 실패했습니다. 응답 데이터가 없습니다.");
          }
          return;
        }

        // 일반 가족 구성원 수정 - API 호출
        const memberData = {
          name: member.name,
          emoji: member.emoji,
          color: member.color,
          relation: member.relation || "other",
          phone_number: member.phone,
          notes: member.memo,
        };

        console.log("가족 구성원 수정 데이터:", memberData);
        const response = await apiClient.updateFamilyMember(editingMemberId, memberData);
        console.log("가족 구성원 수정 응답:", response);

        if (response && response.data) {
          setFamilyMembers((prev) =>
            prev.map((m) =>
              m.id === editingMemberId
                ? {
                  ...m,
                  name: member.name || m.name,
                  emoji: member.emoji || m.emoji,
                  phone: member.phone || m.phone,
                  memo: member.memo || m.memo,
                  color: member.color || m.color,
                }
                : m
            )
          );
          toast.success(`${member.name}님이 수정되었습니다!`);
          setEditingMemberId(null);
          setShowMemberAddSheet(false);
        } else {
          console.error("응답 데이터 없음:", response);
          toast.error("가족 구성원 수정에 실패했습니다. 응답 데이터가 없습니다.");
        }
      } else {
        console.log("가족 구성원 추가 시작:", member);
        // 추가 모드 - API 호출
        const memberData = {
          name: member.name,
          emoji: member.emoji || "🐼",
          color: member.color || `rgba(${Math.floor(Math.random() * 255)}, ${Math.floor(Math.random() * 255)}, ${Math.floor(Math.random() * 255)}, 0.6)`,
          relation: "other",
          phone_number: member.phone,
          notes: member.memo,
        };

        console.log("가족 구성원 추가 데이터:", memberData);
        const response = await apiClient.createFamilyMember(memberData);
        console.log("가족 구성원 추가 응답:", response);

        if (response && response.data) {
          const newMember: FamilyMember = {
            id: response.data.id,
            name: member.name,
            emoji: member.emoji || "🐼",
            color: member.color || `rgba(${Math.floor(Math.random() * 255)}, ${Math.floor(Math.random() * 255)}, ${Math.floor(Math.random() * 255)}, 0.6)`,
            phone: member.phone,
            memo: member.memo,
          };
          setFamilyMembers((prev) => [...prev, newMember]);
          toast.success(`${member.name}님이 추가되었습니다!`);
          setShowMemberAddSheet(false);
        } else {
          console.error("응답 데이터 없음:", response);
          toast.error("가족 구성원 추가에 실패했습니다. 응답 데이터가 없습니다.");
        }
      }
    } catch (error: any) {
      console.error("가족 구성원 저장 실패:", error);
      console.error("에러 상세:", error.response?.data || error.message);
      toast.error(`가족 구성원 저장에 실패했습니다: ${error.response?.data?.detail || error.message || "알 수 없는 오류"}`);
    }
  };

  const handleDeleteMember = async (memberId: string) => {
    const member = familyMembers.find(m => m.id === memberId);
    if (member && window.confirm(`${member.name}님을 삭제하시겠습니까?`)) {
      try {
        // "나"는 삭제하지 않음
        if (memberId === "me") {
          toast.error("기본 사용자는 삭제할 수 없습니다.");
          return;
        }

        console.log("가족 구성원 삭제 시작:", memberId);
        const response = await apiClient.deleteFamilyMember(memberId);
        console.log("가족 구성원 삭제 응답:", response);

        setFamilyMembers((prev) => prev.filter((m) => m.id !== memberId));
        setSelectedMembers((prev) => {
          const newSelection = prev.filter((id) => id !== memberId);
          // localStorage에 저장
          try {
            localStorage.setItem('selectedMembers', JSON.stringify(newSelection));
          } catch (error) {
            console.error("선택된 구성원 저장 실패:", error);
          }
          return newSelection;
        });
        toast.success(`${member.name}님이 삭제되었습니다.`);
      } catch (error: any) {
        console.error("가족 구성원 삭제 실패:", error);
        console.error("에러 상세:", error.response?.data || error.message);
        toast.error(`가족 구성원 삭제에 실패했습니다: ${error.response?.data?.detail || error.message || "알 수 없는 오류"}`);
      }
    }
  };

  const handleSaveWorkContact = (contact: any) => {
    toast.success(`${contact.name}님의 연락처가 저장되었습니다!`);
    console.log("New Work Contact:", contact);
  };

  const handleTodoUpdate = async (id: string, updates: { time: string; duration: number }) => {
    // duration으로부터 endTime 계산
    const [startHours, startMinutes] = updates.time.split(":").map(Number);
    const startTotalMinutes = startHours * 60 + startMinutes;
    const endTotalMinutes = startTotalMinutes + updates.duration;
    const endHours = Math.floor(endTotalMinutes / 60) % 24;
    const endMins = endTotalMinutes % 60;
    const endTime = `${String(endHours).padStart(2, "0")}:${String(endMins).padStart(2, "0")}`;

    // 먼저 Todo를 찾아서 업데이트 가능한지 확인
    const updatedTodo = todos.find(t => t.id === id);
    if (!updatedTodo) {
      console.warn('업데이트할 일정을 찾을 수 없습니다:', id);
      return;
    }

    // 프론트엔드 상태 먼저 업데이트 (즉시 반영)
    setTodos((prev) => {
      return prev.map((todo) =>
        todo.id === id
          ? {
            ...todo,
            time: updates.time,
            startTime: updates.time,
            endTime: endTime,
            duration: updates.duration
          }
          : todo
      );
    });

    // 백엔드에 저장 - Google Calendar 이벤트나 Routine 인스턴스는 제외
    if (
      updatedTodo.id &&
      !updatedTodo.id.startsWith('routine-') &&
      updatedTodo.source !== 'google_calendar' &&
      !updatedTodo.googleCalendarEventId
    ) {
      // UUID 형식인지 확인 (36자 문자열: xxxxxxxx-xxxx-xxxx-xxxx-xxxxxxxxxxxx)
      const isUUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(updatedTodo.id);

      if (isUUID) {
        // 실제 DB의 Todo ID인 경우에만 백엔드 업데이트
        try {
          console.log('[일정 시간 업데이트] 백엔드에 저장:', {
            id: updatedTodo.id,
            start_time: updates.time,
            end_time: endTime
          });

          const updateData = {
            start_time: updates.time,
            end_time: endTime,
            // duration은 계산된 값이므로 별도로 전달하지 않음
          };

          console.log('[일정 시간 업데이트] 백엔드 API 호출:', {
            id: updatedTodo.id,
            data: updateData
          });

          const response = await apiClient.updateTodo(updatedTodo.id, updateData);

          console.log('[일정 시간 업데이트] 백엔드 응답:', response.data);

          console.log('[일정 시간 업데이트] 백엔드 저장 성공');
          toast.success("일정 시간이 변경되었습니다.");
        } catch (error: any) {
          console.error('일정 시간 업데이트 실패:', error);

          // 에러 발생 시 프론트엔드 상태를 원래대로 되돌림
          setTodos((prev) => {
            return prev.map((todo) =>
              todo.id === id
                ? {
                  ...todo,
                  time: updatedTodo.time || updatedTodo.startTime || "09:00",
                  startTime: updatedTodo.startTime,
                  endTime: updatedTodo.endTime,
                  duration: updatedTodo.duration || 60
                }
                : todo
            );
          });

          // 404 에러는 Google Calendar 이벤트 등 실제 DB에 없는 경우이므로 조용히 처리
          if (error.response?.status !== 404) {
            toast.error('일정 시간 업데이트에 실패했습니다.');
          }
        }
      } else {
        // UUID가 아닌 경우 (예: routine-, google_ 등) 프론트엔드 상태만 업데이트
        console.log('[일정 시간 업데이트] 프론트엔드만 업데이트 (UUID 아님):', updatedTodo.id);
        toast.success("일정 시간이 변경되었습니다.");
      }
    } else {
      // Google Calendar 이벤트나 Routine 인스턴스는 프론트엔드 상태만 업데이트
      console.log('[일정 시간 업데이트] 프론트엔드만 업데이트 (Google Calendar/Routine):', id);
      toast.success("일정 시간이 변경되었습니다.");
    }

    // Routine 인스턴스 처리
  };

  // STT/OCR로 추출된 텍스트 및 일정 정보 상태
  const [extractedText, setExtractedText] = useState<string>("");
  const [extractedTodoInfo, setExtractedTodoInfo] = useState<any>(null);

  // 로컬 날짜를 YYYY-MM-DD 형식으로 변환하는 헬퍼 함수
  const formatLocalDate = (date: Date): string => {
    const year = date.getFullYear();
    const month = date.getMonth() + 1;
    const day = date.getDate();
    return `${year}-${String(month).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
  };

  const handleInputMethodSelect = (method: 'voice' | 'camera' | 'text', extractedText?: string, todoInfo?: any) => {
    setShowInputMethodModal(false);

    if (method === 'voice') {
      toast.info('음성 입력을 시작합니다.');
    } else if (method === 'camera') {
      toast.info('이미지 촬영을 시작합니다.');
    } else {
      // 텍스트 입력 또는 STT/OCR로 추출된 텍스트와 일정 정보가 있으면 설정
      // 새로운 입력이 있으면 기존 값 초기화 후 설정
      if (extractedText) {
        setExtractedText(extractedText);
      } else {
        setExtractedText(""); // 새로운 입력이 없으면 초기화
      }
      if (todoInfo) {
        console.log("일정 정보 받음:", todoInfo);
        setExtractedTodoInfo(todoInfo);
      } else {
        setExtractedTodoInfo(null); // 새로운 일정 정보가 없으면 초기화
      }
      setShowAddTodoModal(true);
    }
  };

  /* Helper to get Todos for a specific date (시간표와 분리) */
  const getTodosForDate = (targetDate: Date) => {
    // 로컬 날짜를 직접 포맷팅 (UTC 변환으로 인한 날짜 밀림 방지)
    const year = targetDate.getFullYear();
    const month = targetDate.getMonth() + 1;
    const day = targetDate.getDate();
    const dateString = `${year}-${String(month).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
    const currentDateObj = new Date(dateString);
    currentDateObj.setHours(0, 0, 0, 0);

    // Regular Todos만 반환 (시간표는 제외)
    // 기간 일정인 경우 시작일부터 종료일까지 모든 날짜에 표시
    const regularTodos = todos.filter(t => {
      if (t.isRoutine) return false;
      if (!t.date) return false;

      // 시작일과 동일한 경우
      if (t.date === dateString) return true;

      // 기간 일정인 경우: 시작일과 종료일 사이에 포함되는지 확인
      if (t.endDate && t.endDate !== t.date) {
        const startDate = new Date(t.date);
        const endDate = new Date(t.endDate);

        // 날짜 비교 (시간 제외)
        startDate.setHours(0, 0, 0, 0);
        endDate.setHours(0, 0, 0, 0);

        return currentDateObj >= startDate && currentDateObj <= endDate;
      }

      return false;
    });

    return regularTodos.sort((a, b) => {
      // 하루종일 일정은 맨 위에 (빈 문자열이 먼저 오도록)
      if (!a.time && b.time) return -1;
      if (a.time && !b.time) return 1;
      return (a.time || '').localeCompare(b.time || '');
    });
  };

  // For Todo List tab (Today)
  const displayTodos = getTodosForDate(new Date());

  // 동기화 상태 표시 포맷팅
  const formatLastSyncTime = () => {
    if (!lastSyncTime) return '';
    const now = new Date();
    const diffMs = now.getTime() - lastSyncTime.getTime();
    const diffMins = Math.floor(diffMs / 60000);
    if (diffMins < 1) return '방금 전';
    if (diffMins < 60) return `${diffMins}분 전`;
    const diffHours = Math.floor(diffMins / 60);
    if (diffHours < 24) return `${diffHours}시간 전`;
    const diffDays = Math.floor(diffHours / 24);
    return `${diffDays}일 전`;
  };

  // AddTodoModal용 초기 데이터 계산
  const modalInitialData = editingTodoId
    ? todos.find(t => t.id === editingTodoId)
    : extractedTodoInfo
      ? {
        title: extractedTodoInfo.title || '',
        date: extractedTodoInfo.date || formatLocalDate(new Date()),
        endDate: extractedTodoInfo.endDate || extractedTodoInfo.date || formatLocalDate(new Date()),
        startTime: extractedTodoInfo.startTime || (extractedTodoInfo.isAllDay ? '' : '09:00'),
        endTime: extractedTodoInfo.endTime || (extractedTodoInfo.isAllDay ? '' : '10:00'),
        isAllDay: extractedTodoInfo.isAllDay || false,
        category: extractedTodoInfo.category || '기타',
        checklistItems: extractedTodoInfo.checklistItems && extractedTodoInfo.checklistItems.length > 0
          ? extractedTodoInfo.checklistItems.filter((item: string) => item && item.trim() !== '')
          : [],
        location: extractedTodoInfo.location || '',
        memo: extractedTodoInfo.memo || extractedText || '',
        repeatType: extractedTodoInfo.repeatType || 'none',
        hasNotification: extractedTodoInfo.hasNotification || false,
        alarmTimes: extractedTodoInfo.alarmTimes || [],
      }
      : extractedText
        ? { memo: extractedText }
        : undefined;

  return (
    <div className="min-h-screen bg-[#FAFAFA] flex">


      {/* Main Content Area */}
      <div className={`flex-1 flex ${isLargeDesktop ? 'flex-row h-screen overflow-hidden' : 'flex-col min-h-screen'} ${isMobile ? 'pb-16' : ''}`}>
        <div className={`flex-1 flex flex-col w-full ${isDesktop ? '' : 'max-w-[768px] mx-auto'}`}>


          {/* Header - Profile, Search, Notification */}
          <div className="bg-white px-4 py-3 flex items-center gap-3 border-b border-[#F3F4F6]">
            <button
              onClick={() => setShowProfileMenu(!showProfileMenu)}
              className="w-10 h-10 rounded-full bg-gradient-to-br from-[#FFD4C8] to-[#FF9B82] flex items-center justify-center flex-shrink-0 hover:scale-110 transition-transform"
            >
              <span className="text-xl">{selectedEmoji}</span>
            </button>
            <div className="flex-1 relative">
              <input
                type="text"
                placeholder="일정을 검색해주세요."
                value={searchQuery}
                onChange={handleSearchChange}
                onFocus={handleSearchFocus}
                onBlur={handleSearchBlur}
                className="w-full px-4 py-2 bg-[#F9FAFB] rounded-full text-sm text-[#1F2937] placeholder-[#9CA3AF] focus:outline-none focus:ring-2 focus:ring-[#FF9B82] focus:bg-white transition-all"
              />

              {/* 검색 결과 드롭다운 */}
              {showSearchResults && filteredTodos.length > 0 && (
                <div className="absolute top-full left-0 right-0 mt-2 bg-white rounded-lg shadow-lg border border-[#E5E7EB] z-50 max-h-[400px] overflow-y-auto">
                  <div className="p-2">
                    <div className="text-xs text-[#9CA3AF] px-3 py-2 font-medium">
                      검색 결과 ({filteredTodos.length}개)
                    </div>
                    <div className="space-y-1">
                      {filteredTodos.map((todo) => (
                        <div
                          key={todo.id}
                          onClick={() => {
                            setSelectedTodoForDetail(todo.id);
                            setShowSearchResults(false);
                            setSearchQuery("");
                          }}
                          className="px-3 py-3 rounded-lg hover:bg-[#F9FAFB] cursor-pointer transition-colors border-b border-[#F3F4F6] last:border-b-0"
                        >
                          <div className="flex items-start justify-between gap-2">
                            <div className="flex-1 min-w-0">
                              <div className="flex items-center gap-2 mb-1">
                                <h4 className={`font-medium text-sm ${todo.completed ? "line-through text-[#9CA3AF]" : "text-[#1F2937]"}`}>
                                  {todo.title}
                                </h4>
                                {todo.completed && (
                                  <Check size={14} className="text-[#10B981] flex-shrink-0" />
                                )}
                              </div>
                              <div className="flex items-center gap-2 text-xs text-[#6B7280] mb-1">
                                {todo.date && (
                                  <span className="flex items-center gap-1">
                                    <Calendar size={12} />
                                    {new Date(todo.date).toLocaleDateString('ko-KR', { month: 'short', day: 'numeric' })}
                                  </span>
                                )}
                                {todo.startTime && (
                                  <span className="flex items-center gap-1">
                                    <Clock size={12} />
                                    {todo.startTime}
                                  </span>
                                )}
                                {todo.category && (
                                  <span className={`px-2 py-0.5 rounded text-xs ${getCategoryColor(todo.category)}`}>
                                    {todo.category}
                                  </span>
                                )}
                              </div>
                              {todo.location && (
                                <div className="flex items-center gap-1 text-xs text-[#6B7280] mb-1">
                                  <MapPin size={12} />
                                  <span className="truncate">{todo.location}</span>
                                </div>
                              )}
                              {todo.memo && (
                                <p className="text-xs text-[#6B7280] line-clamp-2 mt-1">
                                  {todo.memo}
                                </p>
                              )}
                              {todo.checklistItems && todo.checklistItems.length > 0 && (
                                <div className="flex flex-wrap gap-1 mt-1">
                                  {todo.checklistItems.slice(0, 3).map((item, index) => (
                                    <span key={index} className="text-xs text-[#9CA3AF] bg-[#F3F4F6] px-2 py-0.5 rounded">
                                      {item}
                                    </span>
                                  ))}
                                  {todo.checklistItems.length > 3 && (
                                    <span className="text-xs text-[#9CA3AF]">
                                      +{todo.checklistItems.length - 3}
                                    </span>
                                  )}
                                </div>
                              )}
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              )}

              {/* 검색 결과 없음 */}
              {showSearchResults && searchQuery.trim().length > 0 && filteredTodos.length === 0 && (
                <div className="absolute top-full left-0 right-0 mt-2 bg-white rounded-lg shadow-lg border border-[#E5E7EB] z-50 p-4">
                  <div className="text-center text-sm text-[#9CA3AF]">
                    검색 결과가 없습니다.
                  </div>
                </div>
              )}
            </div>
            <button className="p-2 flex-shrink-0 relative" onClick={() => {
              setShowNotificationPanel(true);
              setSelectedTodoForDetail(null);
            }}>
              <Bell size={20} className="text-[#6B7280]" />
              {/* 알림 상태 점 */}
              {(() => {
                const now = new Date();
                const currentDate = now.toISOString().split('T')[0];
                const currentTime = `${now.getHours().toString().padStart(2, "0")}:${now.getMinutes().toString().padStart(2, "0")}`;

                // 알림이 설정된 일정만 필터링
                const notifications = todos.filter(todo => {
                  if (!todo.date) return false;
                  // hasNotification과 notificationReminders 모두 확인
                  const hasNotification = todo.hasNotification || false;
                  const notificationReminders = todo.notificationReminders || [];
                  const hasValidNotification = hasNotification && Array.isArray(notificationReminders) && notificationReminders.length > 0;

                  // 디버깅: 알림이 있는데 필터링되지 않는 경우 로그
                  if (hasNotification && notificationReminders.length > 0 && !hasValidNotification) {
                    console.log("[알림 점] 알림 필터링 실패:", {
                      id: todo.id,
                      title: todo.title,
                      hasNotification,
                      notificationReminders,
                      isArray: Array.isArray(notificationReminders)
                    });
                  }

                  return hasValidNotification && !todo.completed;
                });

                // 디버깅: 알림이 설정된 일정 개수 확인
                if (notifications.length > 0) {
                  console.log("[알림 점] 알림이 설정된 일정:", notifications.length, "개");
                }

                // 알림 시간 기준으로 지나간/예정된 알림 분리
                const allPastNotifications: typeof notifications = [];
                const allUpcomingNotifications: typeof notifications = [];

                notifications.forEach(todo => {
                  if (!todo.date) return;
                  const reminders = todo.notificationReminders || [];
                  if (reminders.length === 0) return;

                  const todoDate = todo.date;
                  const todoTime = todo.time || todo.startTime || "00:00";
                  const [hours, minutes] = todoTime.split(':').map(Number);

                  // 일정 날짜/시간 계산
                  const todoDateTime = new Date(todoDate);
                  todoDateTime.setHours(hours, minutes, 0, 0);

                  // 각 알림 리마인더에 대해 알림 시간 계산
                  reminders.forEach((reminder: { value: number; unit: string }) => {
                    const value = reminder.value || 30;
                    const unit = reminder.unit || 'minutes';

                    // 알림 시간 계산
                    let notificationDateTime = new Date(todoDateTime);
                    if (unit === 'minutes') {
                      notificationDateTime.setMinutes(notificationDateTime.getMinutes() - value);
                    } else if (unit === 'hours') {
                      notificationDateTime.setHours(notificationDateTime.getHours() - value);
                    } else if (unit === 'days') {
                      notificationDateTime.setDate(notificationDateTime.getDate() - value);
                    } else if (unit === 'weeks') {
                      notificationDateTime.setDate(notificationDateTime.getDate() - (value * 7));
                    }

                    const notificationDate = notificationDateTime.toISOString().split('T')[0];
                    const notificationTime = `${notificationDateTime.getHours().toString().padStart(2, "0")}:${notificationDateTime.getMinutes().toString().padStart(2, "0")}`;

                    // 알림 시간 기준으로 분류
                    if (notificationDate < currentDate || (notificationDate === currentDate && notificationTime < currentTime)) {
                      allPastNotifications.push(todo);
                    } else {
                      allUpcomingNotifications.push(todo);
                    }
                  });
                });

                // 확인 안된 지나간 알림만 필터링 (지나간 알림 읽음 상태 사용)
                const pastNotifications = allPastNotifications.filter(todo => !readPastNotificationIds.has(todo.id));
                // 예정된 알림 중 읽지 않은 것만 필터링 (예정된 알림 읽음 상태 사용)
                const unreadUpcomingNotifications = allUpcomingNotifications.filter(todo => !readUpcomingNotificationIds.has(todo.id));

                const hasUnreadPast = pastNotifications.length > 0;
                const hasNewUpcoming = unreadUpcomingNotifications.length > 0;

                // 디버깅: 점 표시 상태 확인
                if (notifications.length > 0 || hasUnreadPast || hasNewUpcoming) {
                  console.log("[알림 점] 상태:", {
                    전체알림: notifications.length,
                    지나간알림전체: allPastNotifications.length,
                    확인안된지나간알림: pastNotifications.length,
                    예정된알림전체: allUpcomingNotifications.length,
                    확인안된예정된알림: unreadUpcomingNotifications.length,
                    읽음상태크기_지나간: readPastNotificationIds.size,
                    읽음상태크기_예정: readUpcomingNotificationIds.size,
                    읽음상태_지나간: Array.from(readPastNotificationIds),
                    읽음상태_예정: Array.from(readUpcomingNotificationIds),
                    빨간점표시: hasUnreadPast,
                    초록점표시: hasNewUpcoming,
                    현재시간: `${currentDate} ${currentTime}`
                  });
                }

                // 디버깅: 실제 렌더링 여부 확인
                if (hasNewUpcoming || hasUnreadPast) {
                  console.log("[알림 점] 렌더링:", {
                    hasNewUpcoming,
                    hasUnreadPast,
                    newUpcomingCount: unreadUpcomingNotifications.length,
                    unreadPastCount: pastNotifications.length
                  });
                }

                return (
                  <>
                    {hasNewUpcoming && (
                      <div
                        className="absolute -top-0.5 -right-0.5 w-2 h-2 bg-[#10B981] rounded-full z-50"
                        style={{
                          minWidth: '8px',
                          minHeight: '8px'
                        }}
                        title={`${unreadUpcomingNotifications.length}개의 예정된 알림`}
                      />
                    )}
                    {hasUnreadPast && (
                      <div
                        className={`absolute -top-0.5 rounded-full w-2 h-2 bg-[#EF4444] z-50 ${hasNewUpcoming ? 'right-2' : '-right-0.5'}`}
                        style={{
                          minWidth: '8px',
                          minHeight: '8px'
                        }}
                        title={`${pastNotifications.length}개의 확인 안된 알림`}
                      />
                    )}
                  </>
                );
              })()}
            </button>
          </div>

          {/* Profile Menu Dropdown */}
          {showProfileMenu && (
            <div className="absolute top-16 left-4 right-4 bg-white rounded-2xl shadow-2xl z-50 overflow-hidden max-w-[400px]">
              {/* Header with Close Button */}
              <div className="relative">
                {/* User Info Section */}
                <div className="px-5 py-4 bg-gradient-to-r from-[#FFF0EB] to-[#FFE8E0] border-b border-[#FFD4C8]">
                  <div className="space-y-3">
                    {/* Profile Emoji */}
                    <div className="flex items-center justify-center mb-2">
                      <div className="w-16 h-16 rounded-full bg-gradient-to-br from-[#FFD4C8] to-[#FF9B82] flex items-center justify-center">
                        <span className="text-4xl">{selectedEmoji}</span>
                      </div>
                    </div>
                    {/* User Name */}
                    <div className="flex items-center justify-center">
                      <span className="text-base font-medium text-[#1F2937]">{userName}</span>
                    </div>
                    {/* Email */}
                    <div className="flex items-center justify-center">
                      <span className="text-sm text-[#6B7280]">{userEmail}</span>
                    </div>
                  </div>
                </div>
                {/* Close Button */}
                <button
                  onClick={() => setShowProfileMenu(false)}
                  className="absolute top-3 right-3 p-1.5 bg-white/80 hover:bg-white rounded-full transition-colors shadow-sm"
                  aria-label="닫기"
                >
                  <X size={18} className="text-[#6B7280]" />
                </button>
              </div>

              {/* Menu Items */}
              <div className="py-2">
                <button
                  onClick={() => {
                    setShowProfileMenu(false);
                    setShowMyPageScreen(true);
                  }}
                  className="w-full px-5 py-3.5 flex items-center justify-between hover:bg-[#F9FAFB] transition-colors"
                >
                  <div className="flex items-center gap-3">
                    <User size={20} className="text-[#6B7280]" />
                    <span className="text-[#1F2937]">마이페이지</span>
                  </div>
                  <ChevronRight size={18} className="text-[#9CA3AF]" />
                </button>

                <button
                  onClick={() => {
                    setShowProfileMenu(false);
                    setShowProfileManagementScreen(true);
                  }}
                  className="w-full px-5 py-3.5 flex items-center justify-between hover:bg-[#F9FAFB] transition-colors"
                >
                  <div className="flex items-center gap-3">
                    <Users size={20} className="text-[#6B7280]" />
                    <span className="text-[#1F2937]">프로필 관리</span>
                  </div>
                  <ChevronRight size={18} className="text-[#9CA3AF]" />
                </button>

                <button
                  onClick={() => {
                    setShowProfileMenu(false);
                    setShowSettingsScreen(true);
                  }}
                  className="w-full px-5 py-3.5 flex items-center justify-between hover:bg-[#F9FAFB] transition-colors"
                >
                  <div className="flex items-center gap-3">
                    <Settings size={20} className="text-[#6B7280]" />
                    <span className="text-[#1F2937]">설정</span>
                  </div>
                  <ChevronRight size={18} className="text-[#9CA3AF]" />
                </button>

                <button
                  onClick={() => {
                    setShowProfileMenu(false);
                    setShowCommunityScreen(true);
                  }}
                  className="w-full px-5 py-3.5 flex items-center justify-between hover:bg-[#F9FAFB] transition-colors"
                >
                  <div className="flex items-center gap-3">
                    <Users size={20} className="text-[#6B7280]" />
                    <span className="text-[#1F2937]">커뮤니티</span>
                  </div>
                  <ChevronRight size={18} className="text-[#9CA3AF]" />
                </button>

                <button
                  onClick={() => {
                    setShowProfileMenu(false);
                    toast.info("고객센터로 이동합니다.");
                  }}
                  className="w-full px-5 py-3.5 flex items-center justify-between hover:bg-[#F9FAFB] transition-colors"
                >
                  <div className="flex items-center gap-3">
                    <HelpCircle size={20} className="text-[#6B7280]" />
                    <span className="text-[#1F2937]">고객센터</span>
                  </div>
                  <ChevronRight size={18} className="text-[#9CA3AF]" />
                </button>

                <button
                  onClick={() => {
                    setShowProfileMenu(false);
                    toast.info("사용설명서를 열었습니다.");
                  }}
                  className="w-full px-5 py-3.5 flex items-center justify-between hover:bg-[#F9FAFB] transition-colors"
                >
                  <div className="flex items-center gap-3">
                    <FileText size={20} className="text-[#6B7280]" />
                    <span className="text-[#1F2937]">사용설명서</span>
                  </div>
                  <ChevronRight size={18} className="text-[#9CA3AF]" />
                </button>
              </div>

              {/* Divider */}
              <div className="h-2 bg-[#F3F4F6]" />

              {/* Logout */}
              <button
                onClick={async () => {
                  try {
                    setShowProfileMenu(false);

                    // 백엔드에 로그아웃 요청 (선택사항)
                    try {
                      await apiClient.logout();
                    } catch (error) {
                      console.error('Logout API error:', error);
                      // API 호출 실패해도 로컬 로그아웃은 진행
                    }

                    // 로컬 스토리지에서 토큰 삭제
                    localStorage.removeItem('access_token');
                    localStorage.removeItem('refresh_token');
                    localStorage.removeItem('remember_me');

                    toast.success("로그아웃 되었습니다.");

                    // 페이지 리로드하여 로그인 화면으로 전환
                    setTimeout(() => {
                      window.location.href = '/';
                    }, 500);
                  } catch (error) {
                    console.error('Logout error:', error);
                    toast.error("로그아웃 중 오류가 발생했습니다.");
                  }
                }}
                className="w-full px-5 py-3.5 flex items-center gap-3 hover:bg-[#FEF2F2] transition-colors"
              >
                <LogOut size={20} className="text-[#EF4444]" />
                <span className="text-[#EF4444]">로그아웃</span>
              </button>
            </div>
          )}

          {/* Calendar View Selector - 월간/주간 */}
          <div className="bg-white px-4 py-3 border-b border-[#F3F4F6]">
            <div className="flex gap-2">
              <button
                onClick={() => setCalendarView(calendarView === "month" ? null : "month")}
                className={`flex-1 py-2.5 rounded-lg font-medium transition-colors ${calendarView === "month"
                  ? "bg-[#FF9B82] text-white"
                  : "bg-[#F9FAFB] text-[#6B7280] hover:bg-[#F3F4F6]"
                  }`}
              >
                월간
              </button>
              <button
                onClick={() => setCalendarView(calendarView === "week" ? null : "week")}
                className={`flex-1 py-2.5 rounded-lg font-medium transition-colors ${calendarView === "week"
                  ? "bg-[#FF9B82] text-white"
                  : "bg-[#F9FAFB] text-[#6B7280] hover:bg-[#F3F4F6]"
                  }`}
              >
                주간
              </button>
            </div>
          </div>


          {/* Notification Panel (Mobile/Tablet/Small Desktop Modal) */}
          {!isLargeDesktop && (
            <NotificationPanel
              isOpen={showNotificationPanel && !showTodoDetailFromNotification}
              onClose={() => {
                setShowNotificationPanel(false);
                setShowTodoDetailFromNotification(false);
              }}
              todos={todos}
              readNotificationIds={readNotificationIds}
              readUpcomingNotificationIds={readUpcomingNotificationIds}
              readPastNotificationIds={readPastNotificationIds}
              onMarkAsRead={(todoId, notificationType) => {
                if (notificationType === 'upcoming') {
                  setReadUpcomingNotificationIds(prev => new Set([...prev, todoId]));
                } else {
                  setReadPastNotificationIds(prev => new Set([...prev, todoId]));
                }
              }}
              onTodoClick={(todoId) => {
                setShowTodoDetailFromNotification(true);
                setSelectedTodoForDetail(todoId);
              }}
            />
          )}

          {/* Timeline ToDo List */}
          <div className="flex-1 overflow-auto bg-white relative">
            {/* Profile Menu Dropdown */}
            {/* Profile Menu Dropdown Removed */}

            <div className="px-4 py-4 flex flex-col">

              {/* Month Calendar */}
              {calendarView === "month" && (
                <div className="flex flex-col h-full">
                  {/* Calendar - Fixed size */}
                  <div className="flex-shrink-0">
                    <MonthCalendar
                      todos={todos}
                      selectedDate={selectedDate}
                      onDateSelect={(date) => {
                        setSelectedDate(date);
                      }}
                      onTodoClick={(todoId) => setSelectedTodoForDetail(todoId)}
                    />
                  </div>

                  {/* Selected Date Todos - Scrollable */}
                  <div className="flex-1 overflow-y-auto pt-4 border-t border-[#F3F4F6]">
                    <h3 className="font-semibold text-[#1F2937] mb-3 px-1">
                      일정
                    </h3>
                    <div className="space-y-2">
                      {(selectedDate ? (() => {
                        // 선택된 날짜의 일정 필터링 (기간 일정 포함)
                        const selectedDateObj = new Date(selectedDate);
                        selectedDateObj.setHours(0, 0, 0, 0);

                        return todos.filter(t => {
                          if (t.isRoutine || !t.date) return false;

                          // 시작일과 동일한 경우
                          if (t.date === selectedDate) return true;

                          // 기간 일정인 경우: 시작일과 종료일 사이에 포함되는지 확인
                          if (t.endDate && t.endDate !== t.date) {
                            const startDate = new Date(t.date);
                            const endDate = new Date(t.endDate);

                            startDate.setHours(0, 0, 0, 0);
                            endDate.setHours(0, 0, 0, 0);

                            return selectedDateObj >= startDate && selectedDateObj <= endDate;
                          }

                          return false;
                        }).sort((a, b) => a.time.localeCompare(b.time));
                      })() : displayTodos).map((todo) => (
                        <div
                          key={todo.id}
                          className={`${getCategoryColor(todo.category)} border-l-4 rounded-lg p-3 cursor-pointer hover:shadow-sm transition-all`}
                          onClick={() => setSelectedTodoForDetail(todo.id)}
                        >
                          <div className="flex items-center gap-[12px]">
                            {/* Checkbox on left */}
                            <div
                              onClick={(e) => {
                                e.stopPropagation();
                                toggleTodoComplete(todo.id);
                              }}
                              className={`w-5 h-5 rounded border-2 flex items-center justify-center flex-shrink-0 cursor-pointer hover:scale-110 transition-transform ${todo.completed
                                ? "bg-[#FF9B82] border-[#FF9B82]"
                                : "border-[#D1D5DB] bg-white hover:border-[#FF9B82]"
                                }`}
                            >
                              {todo.completed && (
                                <Check size={14} className="text-white" strokeWidth={3} />
                              )}
                            </div>
                            {/* Schedule details: time, title format */}
                            <div className="flex-1 flex items-center gap-1 min-w-0">
                              <span className="text-sm text-[#6B7280] flex-shrink-0">
                                {todo.isAllDay
                                  ? '하루종일'
                                  : todo.startTime && todo.endTime
                                    ? `${todo.startTime} ~ ${todo.endTime}`
                                    : todo.time || ''}
                              </span>
                              <span className="text-sm text-[#9CA3AF] flex-shrink-0">,</span>
                              <h4
                                className={`text-sm font-medium truncate ${todo.completed
                                  ? "line-through text-[#9CA3AF]"
                                  : "text-[#1F2937]"
                                  }`}
                              >
                                {todo.title}
                              </h4>
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              )}

              {/* Week Calendar */}
              {calendarView === "week" && (
                <>
                  {/* 프로필 선택 영역 */}
                  <div className="bg-white px-4 pt-4 pb-3 border-b border-[#F3F4F6]">
                    <div className="flex items-center justify-between mb-3">
                      <h4 className="font-semibold text-[#1F2937]">프로필</h4>
                    </div>
                    {/* 가로 스크롤 가능한 프로필 목록 */}
                    <div className="flex gap-3 overflow-x-auto pt-2 pb-2 -mx-4 px-4 scrollbar-thin scrollbar-thumb-[#FF9B82] scrollbar-track-[#F3F4F6]">
                      {familyMembers.map((member) => {
                        const isSelected = selectedMembers.includes(member.id);
                        return (
                          <button
                            key={member.id}
                            onClick={() => toggleMemberSelection(member.id)}
                            className={`flex flex-col items-center gap-2 p-3 rounded-xl transition-all min-w-[80px] flex-shrink-0 ${isSelected
                              ? "bg-[#FF9B82] shadow-md scale-100"
                              : "bg-[#F9FAFB] hover:bg-[#F3F4F6]"
                              }`}
                          >
                            <div
                              className={`w-10 h-10 rounded-full flex items-center justify-center text-xl transition-all relative ${isSelected
                                ? "bg-white"
                                : "bg-gradient-to-br from-[#FFD4C8] to-[#FF9B82]"
                                }`}
                            >
                              {member.emoji}
                            </div>
                            <span
                              className={`text-xs font-medium ${isSelected ? "text-white" : "text-[#6B7280]"
                                }`}
                            >
                              {member.name}
                            </span>
                          </button>
                        );
                      })}
                    </div>
                  </div>
                  <WeekCalendar
                    todos={todos}
                    familyMembers={familyMembers}
                    selectedMembers={selectedMembers}
                    onTodoUpdate={handleTodoUpdate}
                    onTodoClick={(todoId) => setSelectedTodoForDetail(todoId)}
                  />
                </>
              )}
            </div>

            {/* Today's ToDo List - Only visible when no calendar tab is selected */}
            {calendarView === null && (
              <div className="px-4 py-4">
                <div className="mb-4 px-1">
                  <h2 className="text-lg font-bold text-[#1F2937]">
                    오늘 할 일
                    <span className="ml-2 text-base font-normal text-[#6B7280]">
                      {new Date().getMonth() + 1}월 {new Date().getDate()}일 ({['일', '월', '화', '수', '목', '금', '토'][new Date().getDay()]})
                    </span>
                  </h2>
                </div>
                <div className={isDesktop ? "grid grid-cols-2 xl:grid-cols-3 gap-4 auto-rows-max" : "space-y-3"}>
                  {displayTodos.length === 0 ? (
                    <div className="text-center py-8 text-[#9CA3AF]">
                      <p className="text-sm">오늘 예정된 일정이 없습니다.</p>
                    </div>
                  ) : (
                    displayTodos.map((todo) => (
                      <div
                        key={todo.id}
                        className={`${getCategoryColor(todo.category)} border-l-4 rounded-lg p-4 hover:shadow-sm transition-all cursor-pointer`}
                        onClick={() => setSelectedTodoForDetail(todo.id)}
                      >
                        <div className="flex items-start justify-between gap-2">
                          <div className="flex-1">
                            <div className="flex items-center gap-2">
                              <div
                                onClick={(e) => {
                                  e.stopPropagation();
                                  toggleTodoComplete(todo.id);
                                }}
                                className={`w-5 h-5 rounded border-2 flex items-center justify-center flex-shrink-0 cursor-pointer hover:scale-110 transition-transform ${todo.completed
                                  ? "bg-[#FF9B82] border-[#FF9B82]"
                                  : "border-[#D1D5DB] bg-white hover:border-[#FF9B82]"
                                  }`}
                              >
                                {todo.completed && (
                                  <Check size={14} className="text-white" strokeWidth={3} />
                                )}
                              </div>
                              <h4
                                className={`font-medium ${todo.completed
                                  ? "line-through text-[#9CA3AF]"
                                  : "text-[#1F2937]"
                                  }`}
                              >
                                {todo.title}
                              </h4>
                            </div>
                            <div className="flex items-center gap-2 mt-2 ml-7">
                              <span className="text-xs text-[#6B7280]">
                                {todo.isAllDay
                                  ? '하루종일'
                                  : todo.endDate && todo.endDate !== todo.date
                                    ? `${todo.date} ~ ${todo.endDate}`
                                    : todo.startTime && todo.endTime
                                      ? `${todo.startTime} ~ ${todo.endTime}`
                                      : todo.time
                                        ? `${todo.time} • ${formatDuration(todo.duration || 0)}`
                                        : ''}
                              </span>
                              <span className="text-xs text-[#9CA3AF] bg-white px-2 py-0.5 rounded-full">
                                {todo.category}
                              </span>
                            </div>
                          </div>
                        </div>
                      </div>
                    ))
                  )}
                </div>
              </div>
            )}
          </div>

          {/* Todo Detail Modal - 공통 사용 (모든 탭에서 표시) */}
          {!isLargeDesktop && selectedTodoForDetail && (() => {
            const todo = todos.find(t => t.id === selectedTodoForDetail);
            if (!todo) return null;

            // 체크리스트 항목 준비
            const checklistItems = todo.checklistItems || [];
            const todoChecklistStates = checklistItemStates[todo.id] || {};

            // 체크리스트 항목 토글 함수
            const toggleChecklistItem = (itemIndex: number) => {
              const itemKey = `item-${itemIndex}`;
              setChecklistItemStates(prev => ({
                ...prev,
                [todo.id]: {
                  ...prev[todo.id],
                  [itemKey]: !prev[todo.id]?.[itemKey],
                },
              }));
            };

            return (
              <>
                {/* Backdrop */}
                <div
                  className="fixed inset-0 bg-black/20 z-40"
                  onClick={() => {
                    setSelectedTodoForDetail(null);
                    if (showTodoDetailFromNotification) {
                      setShowTodoDetailFromNotification(false);
                      setShowNotificationPanel(true);
                    }
                  }}
                />

                {/* Detail Box */}
                <div className="fixed top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 w-96 max-w-[90vw] max-h-[80vh] bg-white rounded-2xl shadow-2xl z-50 overflow-hidden flex flex-col">
                  {/* 상단 색상 헤더 - 다른 팝업들과 동일한 스타일 */}
                  <div className="bg-gradient-to-r from-[#FF9B82] to-[#FFB499] px-6 py-4 text-white rounded-t-2xl relative">
                    <div className="flex items-center justify-between">
                      <h3 className="font-semibold text-white flex-1">일정 상세</h3>
                    </div>
                    {/* 우측 상단 닫기 버튼 */}
                    <button
                      onClick={() => {
                        setSelectedTodoForDetail(null);
                        if (showTodoDetailFromNotification) {
                          setShowTodoDetailFromNotification(false);
                          setShowNotificationPanel(true);
                        }
                      }}
                      className="absolute top-3 right-3 w-7 h-7 flex items-center justify-center hover:bg-white/20 rounded-full transition-colors"
                      aria-label="닫기"
                    >
                      <X size={16} className="text-white" />
                    </button>
                  </div>
                  <div className="p-5 overflow-y-auto flex-1">
                    <div className="space-y-4">
                      <div className="bg-[#FAFAFA] rounded-lg p-4">
                        <h4 className="font-medium text-[#1F2937] mb-4 text-lg">{todo.title}</h4>

                        <div className="space-y-3">
                          {/* 날짜 - 기간 표시 */}
                          {todo.date && (
                            <div className="flex items-center gap-3 text-sm text-[#6B7280]">
                              <Calendar size={18} className="text-[#9CA3AF]" />
                              <span>
                                {todo.endDate && todo.endDate !== todo.date
                                  ? `${new Date(todo.date).toLocaleDateString('ko-KR', { year: 'numeric', month: 'long', day: 'numeric' })} ~ ${new Date(todo.endDate).toLocaleDateString('ko-KR', { year: 'numeric', month: 'long', day: 'numeric' })}`
                                  : new Date(todo.date).toLocaleDateString('ko-KR', { year: 'numeric', month: 'long', day: 'numeric', weekday: 'short' })}
                              </span>
                            </div>
                          )}

                          {/* 시간 */}
                          <div className="flex items-center gap-3 text-sm text-[#6B7280]">
                            <Clock size={18} className="text-[#9CA3AF]" />
                            <div className="flex flex-col gap-1">
                              {todo.isAllDay ? (
                                <span className="font-medium">하루종일</span>
                              ) : (
                                <>
                                  <span>
                                    {todo.startTime || todo.time} ~ {todo.endTime || (todo.duration ? `${Math.floor(todo.duration / 60)}:${String(todo.duration % 60).padStart(2, '0')}` : '')}
                                  </span>
                                  {todo.duration && <span className="text-xs text-[#9CA3AF]">({formatDuration(todo.duration)})</span>}
                                </>
                              )}
                            </div>
                          </div>

                          {/* 카테고리 */}
                          <div className="flex items-center gap-3 text-sm text-[#6B7280]">
                            <Tag size={18} className="text-[#9CA3AF]" />
                            <span
                              className={`px-3 py-1 rounded text-sm ${getCategoryColor(todo.category)}`}
                            >
                              {todo.category}
                            </span>
                          </div>

                          {/* 장소 */}
                          {todo.location && (
                            <div className="flex items-center gap-3 text-sm text-[#6B7280]">
                              <MapPin size={18} className="text-[#9CA3AF]" />
                              <span>{todo.location}</span>
                            </div>
                          )}

                          {/* 체크리스트 항목 표시 */}
                          {checklistItems.length > 0 && (
                            <div className="pt-3 border-t border-[#E5E7EB]">
                              <h5 className="text-xs font-medium text-[#9CA3AF] uppercase mb-2">체크리스트</h5>
                              <div className="space-y-2">
                                {checklistItems.map((itemText, index) => {
                                  const itemKey = `item-${index}`;
                                  const isCompleted = todoChecklistStates[itemKey] || false;
                                  return (
                                    <div key={index} className="flex items-center gap-3">
                                      <button
                                        onClick={() => toggleChecklistItem(index)}
                                        className={`
                                      w-5 h-5 rounded border-2 flex items-center justify-center flex-shrink-0 transition-colors
                                      ${isCompleted ? 'bg-[#FF9B82] border-[#FF9B82]' : 'border-[#D1D5DB] hover:border-[#FF9B82]'}
                                    `}
                                      >
                                        {isCompleted && <Check size={14} className="text-white" />}
                                      </button>
                                      <span className={`text-sm text-[#1F2937] ${isCompleted ? 'line-through text-[#9CA3AF]' : ''}`}>
                                        {itemText}
                                      </span>
                                    </div>
                                  );
                                })}
                              </div>
                            </div>
                          )}

                          {/* 미루기 설정 */}
                          <div className="flex items-center gap-3 text-sm text-[#6B7280] pt-3 border-t border-[#E5E7EB]">
                            <label className="flex items-center gap-2 cursor-pointer">
                              <input
                                type="checkbox"
                                checked={todo.postponeToNextDay || false}
                                onChange={async (e) => {
                                  const isChecked = e.target.checked;

                                  // 프론트엔드 상태 업데이트
                                  setTodos(prev =>
                                    prev.map(t =>
                                      t.id === todo.id
                                        ? { ...t, postponeToNextDay: isChecked }
                                        : t
                                    )
                                  );

                                  // 체크박스가 해제되면 다음날 일정 삭제
                                  if (!isChecked) {
                                    try {
                                      // 다음날 날짜 계산
                                      if (!todo.date) {
                                        return;
                                      }
                                      const currentDate = new Date(todo.date);
                                      const nextDate = new Date(currentDate);
                                      nextDate.setDate(nextDate.getDate() + 1);

                                      // 다음날 날짜 문자열로 변환
                                      const nextDateString = `${nextDate.getFullYear()}-${String(nextDate.getMonth() + 1).padStart(2, '0')}-${String(nextDate.getDate()).padStart(2, '0')}`;

                                      // 다음날에 같은 일정 찾기 (제목, 날짜, 시작 시간이 일치)
                                      const nextDayTodo = todos.find(t =>
                                        t.title === todo.title &&
                                        t.date === nextDateString &&
                                        t.startTime === todo.startTime
                                      );

                                      if (nextDayTodo) {
                                        console.log("미루기 해제: 다음날 일정 삭제 시작:", nextDayTodo.id);
                                        await deleteTodo(nextDayTodo.id);
                                        toast.success("다음날 일정이 삭제되었습니다.");
                                      }
                                    } catch (error: any) {
                                      console.error("다음날 일정 삭제 실패:", error);
                                      toast.error("다음날 일정 삭제에 실패했습니다.");
                                    }
                                    return;
                                  }

                                  // 체크박스가 체크되면 다음날 일정 생성
                                  if (isChecked) {
                                    try {
                                      // 다음날 날짜 계산
                                      if (!todo.date) {
                                        toast.error("일정 날짜가 없습니다.");
                                        return;
                                      }
                                      const currentDate = new Date(todo.date);
                                      const nextDate = new Date(currentDate);
                                      nextDate.setDate(nextDate.getDate() + 1);

                                      // 다음날 날짜 문자열로 변환
                                      const nextDateString = `${nextDate.getFullYear()}-${String(nextDate.getMonth() + 1).padStart(2, '0')}-${String(nextDate.getDate()).padStart(2, '0')}`;

                                      // 다음날에 이미 같은 일정이 있는지 확인
                                      const existingNextDayTodo = todos.find(t =>
                                        t.title === todo.title &&
                                        t.date === nextDateString &&
                                        t.startTime === todo.startTime
                                      );

                                      if (existingNextDayTodo) {
                                        toast.info("다음날에 이미 같은 일정이 있습니다.");
                                        return;
                                      }

                                      // 다음날 일정 데이터 준비
                                      const duration = todo.duration || 60;
                                      const [startHours, startMinutes] = (todo.startTime || "09:00").split(':').map(Number);
                                      const startTotalMinutes = startHours * 60 + startMinutes;
                                      const endTotalMinutes = startTotalMinutes + duration;
                                      const endHours = Math.floor(endTotalMinutes / 60) % 24;
                                      const endMins = endTotalMinutes % 60;
                                      const endTime = `${String(endHours).padStart(2, '0')}:${String(endMins).padStart(2, '0')}`;

                                      const nextDayTodoData = {
                                        title: todo.title,
                                        description: todo.memo || "",
                                        memo: todo.memo || "",
                                        location: todo.location || "",
                                        date: nextDateString,
                                        start_time: todo.startTime || "09:00",
                                        end_time: endTime,
                                        all_day: todo.isAllDay || false,
                                        category: todo.category || "기타",
                                        status: 'pending',
                                        has_notification: todo.hasNotification || false,
                                        notification_times: todo.alarmTimes || [],
                                        repeat_type: "none",
                                        checklist_items: todo.checklistItems || [],
                                      };

                                      console.log("다음날 일정 생성 시작:", nextDayTodoData);
                                      const response = await apiClient.createTodo(nextDayTodoData);

                                      if (response && response.data) {
                                        // 응답 데이터에서 날짜 형식 변환
                                        let todoDate = response.data.date;
                                        if (todoDate instanceof Date) {
                                          const year = todoDate.getFullYear();
                                          const month = todoDate.getMonth() + 1;
                                          const day = todoDate.getDate();
                                          todoDate = `${year}-${String(month).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
                                        } else if (typeof todoDate === 'string') {
                                          todoDate = todoDate;
                                        }

                                        const newNextDayTodo: TodoItem = {
                                          id: response.data.id,
                                          title: response.data.title,
                                          time: response.data.start_time || "09:00",
                                          duration: duration,
                                          completed: false,
                                          category: response.data.category || "기타",
                                          date: todoDate,
                                          startTime: response.data.start_time,
                                          endTime: response.data.end_time,
                                          isAllDay: response.data.all_day || false,
                                          memo: response.data.memo || response.data.description || "",
                                          location: response.data.location || "",
                                          hasNotification: response.data.has_notification || false,
                                          alarmTimes: response.data.notification_times || [],
                                          repeatType: response.data.repeat_type || "none",
                                          checklistItems: response.data.checklist_items?.map((item: any) => item.text || item) || [],
                                          memberId: todo.memberId,
                                          isRoutine: false,
                                        };

                                        setTodos(prev => [...prev, newNextDayTodo]);
                                        toast.success("다음날 일정이 추가되었습니다.");
                                        console.log("다음날 일정 생성 완료:", newNextDayTodo);
                                      } else {
                                        console.error("응답 데이터 없음:", response);
                                        toast.error("다음날 일정 추가에 실패했습니다.");
                                      }
                                    } catch (error: any) {
                                      console.error("다음날 일정 생성 실패:", error);
                                      console.error("에러 상세:", error.response?.data || error.message);
                                      toast.error(`다음날 일정 추가에 실패했습니다: ${error.response?.data?.detail || error.message || "알 수 없는 오류"}`);
                                    }
                                  }
                                }}
                                className="w-4 h-4 text-[#FF9B82] border-[#D1D5DB] rounded focus:ring-2 focus:ring-[#FF9B82]"
                              />
                              <span className="text-sm text-[#1F2937]">미루기</span>
                            </label>
                          </div>

                          {/* 메모 */}
                          {todo.memo && (
                            <div className="pt-3 border-t border-[#E5E7EB]">
                              <h5 className="text-xs font-medium text-[#9CA3AF] uppercase mb-2">메모</h5>
                              <p className="text-sm text-[#1F2937] whitespace-pre-wrap">{todo.memo}</p>
                            </div>
                          )}

                          {/* 반복 설정 */}
                          {todo.repeatType && todo.repeatType !== 'none' && (
                            <div className="flex items-center gap-3 text-sm text-[#6B7280] pt-3 border-t border-[#E5E7EB]">
                              <Repeat size={18} className="text-[#9CA3AF]" />
                              <span>
                                {todo.repeatType === 'daily' && '매일 반복'}
                                {todo.repeatType === 'weekly' && '매주 반복'}
                                {todo.repeatType === 'monthly' && '매월 반복'}
                                {todo.repeatType === 'yearly' && '매년 반복'}
                              </span>
                            </div>
                          )}

                          {/* 알림 설정 */}
                          {todo.hasNotification && (
                            <div className="pt-3 border-t border-[#E5E7EB]">
                              <div className="flex items-center gap-3 text-sm text-[#6B7280] mb-2">
                                <Bell size={18} className="text-[#9CA3AF]" />
                                <span className="font-medium">알림</span>
                              </div>
                              {(() => {
                                const reminders = todo.notificationReminders || [];
                                if (reminders.length > 0) {
                                  return (
                                    <div className="ml-7 space-y-1">
                                      {reminders.map((reminder: { value: number; unit: string }, index: number) => {
                                        const unitText = reminder.unit === 'minutes' ? '분' :
                                          reminder.unit === 'hours' ? '시간' :
                                            reminder.unit === 'days' ? '일' : '주';
                                        return (
                                          <div key={index} className="text-xs text-[#6B7280]">
                                            • {reminder.value}{unitText} 전
                                          </div>
                                        );
                                      })}
                                    </div>
                                  );
                                } else if (todo.alarmTimes && todo.alarmTimes.length > 0) {
                                  return (
                                    <div className="ml-7 space-y-1">
                                      {todo.alarmTimes.map((alarmTime, index) => (
                                        <div key={index} className="text-xs text-[#6B7280]">
                                          • {alarmTime}
                                        </div>
                                      ))}
                                    </div>
                                  );
                                }
                                return null;
                              })()}
                            </div>
                          )}

                          {/* 완료 상태 */}
                          <div className="pt-3 border-t border-[#E5E7EB]">
                            <div className="flex items-center gap-2">
                              <span className="text-sm text-[#6B7280]">상태:</span>
                              <span className={`text-sm font-medium ${todo.completed ? "text-[#10B981]" : "text-[#F59E0B]"
                                }`}>
                                {todo.completed ? "완료" : "미완료"}
                              </span>
                            </div>
                          </div>
                        </div>
                      </div>
                    </div>

                    {/* 수정 및 삭제 버튼 */}
                    <div className="mt-6 pt-4 border-t border-[#E5E7EB] flex gap-3">
                      <button
                        onClick={async () => {
                          if (window.confirm('이 일정을 삭제하시겠습니까?')) {
                            console.log("일정 상세 모달에서 삭제 버튼 클릭:", todo.id);
                            await deleteTodo(todo.id);
                            setSelectedTodoForDetail(null);
                            if (showTodoDetailFromNotification) {
                              setShowTodoDetailFromNotification(false);
                              setShowNotificationPanel(true);
                            }
                          }
                        }}
                        className="flex-1 px-4 py-3 bg-[#EF4444] text-white rounded-lg hover:bg-[#DC2626] transition-colors font-medium flex items-center justify-center gap-2"
                      >
                        <Trash2 size={18} />
                        삭제
                      </button>
                      <button
                        onClick={() => {
                          setEditingTodoId(todo.id);
                          // 수정 모드로 열 때는 입력값 초기화하지 않음 (기존 일정 데이터 사용)
                          setShowAddTodoModal(true);
                          setSelectedTodoForDetail(null);
                          if (showTodoDetailFromNotification) {
                            setShowTodoDetailFromNotification(false);
                          }
                        }}
                        className="flex-1 px-4 py-3 bg-[#FF9B82] text-white rounded-lg hover:bg-[#FF8A6D] transition-colors font-medium flex items-center justify-center gap-2"
                      >
                        <Edit2 size={18} />
                        수정
                      </button>
                    </div>
                  </div>
                </div>
              </>
            );
          })()
          }

          {/* Floating Action Button (Add Todo) */}
          <button
            className="absolute w-16 h-16 bg-[#FF9B82] rounded-full shadow-lg flex items-center justify-center text-white hover:bg-[#FF8A6D] hover:shadow-xl transition-colors z-40 cursor-pointer select-none"
            style={{
              right: `16px`,
              bottom: isDesktop ? `24px` : `88px`, // 데스크탑: 24px, 모바일/태블릿: 하단 네비(64px) + 24px = 88px
              transform: `translate(${fabPosition.x}px, ${fabPosition.y}px)`,
              willChange: 'transform',
            }}
            aria-label="일정 추가"
            onMouseDown={handleFabMouseDown}
            onTouchStart={handleFabTouchStart}
          >
            <Pencil size={28} strokeWidth={2.5} />
          </button>

          {/* Input Method Modal */}
          {
            showInputMethodModal && (
              <InputMethodModal
                isOpen={showInputMethodModal}
                onClose={() => {
                  setShowInputMethodModal(false);
                  // InputMethodModal을 닫을 때도 입력값 초기화
                  setExtractedText("");
                  setExtractedTodoInfo(null);
                  setInputMethodInitialMode('voice'); // 기본값으로 리셋
                }}
                onSelect={handleInputMethodSelect}
                initialMethod={inputMethodInitialMode}
              />
            )
          }

          {/* Add Todo Modal */}
          {
            showAddTodoModal && !isLargeDesktop && (
              <AddTodoModal
                isOpen={showAddTodoModal}
                onClose={() => {
                  setShowAddTodoModal(false);
                  setEditingTodoId(null);
                  setExtractedText(""); // 모달 닫을 때 추출된 텍스트 초기화
                  setExtractedTodoInfo(null); // 모달 닫을 때 추출된 일정 정보 초기화
                }}
                onSave={handleSaveDetailedTodo}
                onOpenInputMethod={(method) => {
                  setInputMethodInitialMode(method);
                  setShowInputMethodModal(true);
                }}
                familyMembers={familyMembers}
                initialData={
                  editingTodoId
                    ? todos.find(t => t.id === editingTodoId)
                    : extractedTodoInfo
                      ? {
                        title: extractedTodoInfo.title || '',
                        date: extractedTodoInfo.date || formatLocalDate(new Date()),
                        endDate: extractedTodoInfo.endDate || extractedTodoInfo.date || formatLocalDate(new Date()), // 종료 날짜 (없으면 시작 날짜와 동일)
                        startTime: extractedTodoInfo.startTime || (extractedTodoInfo.isAllDay ? '' : '09:00'),
                        endTime: extractedTodoInfo.endTime || (extractedTodoInfo.isAllDay ? '' : '10:00'),
                        isAllDay: extractedTodoInfo.isAllDay || false,
                        category: extractedTodoInfo.category || '기타',
                        checklistItems: extractedTodoInfo.checklistItems && extractedTodoInfo.checklistItems.length > 0
                          ? extractedTodoInfo.checklistItems.filter((item: string) => item && item.trim() !== '')
                          : [],
                        location: extractedTodoInfo.location || '',
                        memo: extractedTodoInfo.memo || extractedText || '',
                        repeatType: extractedTodoInfo.repeatType || 'none',
                        hasNotification: extractedTodoInfo.hasNotification || false,
                        alarmTimes: extractedTodoInfo.alarmTimes || [],
                      }
                      : extractedText
                        ? { memo: extractedText }
                        : undefined
                }
              />
            )
          }

          {/* Member Add Sheet */}
          <MemberAddSheet
            isOpen={showMemberAddSheet}
            onClose={() => {
              setShowMemberAddSheet(false);
              setEditingMemberId(null);
            }}
            onSave={handleSaveMember}
            initialData={editingMemberId ? familyMembers.find(m => m.id === editingMemberId) : undefined}
          />

          {/* Work Contact Add Sheet */}
          <WorkContactAddSheet
            isOpen={showWorkContactAddSheet}
            onClose={() => setShowWorkContactAddSheet(false)}
            onSave={handleSaveWorkContact}
          />

          {/* Community Screen */}
          <CommunityScreen
            isOpen={showCommunityScreen}
            onClose={() => setShowCommunityScreen(false)}
          />

          {/* MyPage Screen */}
          <MyPageScreen
            isOpen={showMyPageScreen}
            onClose={() => setShowMyPageScreen(false)}
            userName={userName}
            userEmail={userEmail}
            selectedEmoji={selectedEmoji}
            onUserNameChange={async (name: string) => {
              try {
                await apiClient.updateUser({ name });
                setUserName(name);
                toast.success("이름이 변경되었습니다.");
              } catch (error) {
                console.error("이름 변경 실패:", error);
                toast.error("이름 변경에 실패했습니다.");
              }
            }}
            onEmojiChange={async (emoji: string) => {
              try {
                await apiClient.updateUser({ avatar_emoji: emoji });
                setSelectedEmoji(emoji);
                toast.success("프로필 이모지가 변경되었습니다.");
              } catch (error) {
                console.error("이모지 변경 실패:", error);
                toast.error("이모지 변경에 실패했습니다.");
              }
            }}
          />

          {/* Profile Management Screen */}
          <ProfileManagementScreen
            isOpen={showProfileManagementScreen}
            onClose={() => setShowProfileManagementScreen(false)}
            onProfileUpdate={async () => {
              // 프로필 업데이트 시 프로필 목록 다시 로드
              try {
                const familyResponse = await apiClient.getFamilyMembers();
                if (familyResponse.data && Array.isArray(familyResponse.data)) {
                  const defaultColors = [
                    "#9B82FF",
                    "#9ae3a9",
                    "#FFD482",
                    "#82D4FF",
                    "#FF82D4",
                    "#FF9B82",
                  ];

                  const formattedMembers = familyResponse.data.map((member: any, index: number) => {
                    let memberColor = member.color_code || member.color;
                    if (!memberColor || memberColor.trim() === '') {
                      memberColor = defaultColors[index % defaultColors.length];
                    }

                    return {
                      id: member.id,
                      name: member.name,
                      emoji: member.emoji || "🐼",
                      color: memberColor,
                      phone: member.phone_number,
                      memo: member.notes,
                    };
                  });

                  // 현재 사용자 정보 다시 로드
                  const userResponse = await apiClient.getCurrentUser();
                  const currentUserName = userResponse?.data?.name || "나";
                  const currentUserEmoji = userResponse?.data?.avatar_emoji || "🐼";

                  formattedMembers.unshift({
                    id: "me",
                    name: currentUserName,
                    emoji: currentUserEmoji,
                    color: "rgba(255, 155, 130, 0.6)",
                    phone: undefined,
                    memo: undefined,
                  });

                  setFamilyMembers(formattedMembers);
                }
              } catch (error) {
                console.error("프로필 목록 다시 로드 실패:", error);
              }
            }}
          />

          {/* Category Management Screen */}
          <CategoryManagementScreen
            isOpen={showCategoryManagementScreen}
            onClose={() => setShowCategoryManagementScreen(false)}
          />

          {/* Settings Screen */}
          <SettingsScreen
            isOpen={showSettingsScreen}
            onClose={() => setShowSettingsScreen(false)}
            onRefreshCalendar={loadGoogleCalendarEvents}
            onOpenCommunity={() => setShowCommunityScreen(true)}
            onOpenCustomerCenter={() => toast.info('고객센터 준비 중입니다.')}
            onOpenUserGuide={() => toast.info('사용설명서 준비 중입니다.')}
          />

        </div >

        {/* Desktop Detail Panel & Notification Panel & Add Todo Panel */}
        {
          isLargeDesktop && (
            <>
              {showAddTodoModal ? (
                <div className="w-[400px] h-full border-l border-[#F3F4F6] relative z-30 bg-white">
                  <AddTodoModal
                    isOpen={true}
                    variant="panel"
                    onClose={() => {
                      setShowAddTodoModal(false);
                      setEditingTodoId(null);
                      setExtractedText("");
                      setExtractedTodoInfo(null);
                    }}
                    onSave={handleSaveDetailedTodo}
                    onOpenInputMethod={(method) => {
                      setInputMethodInitialMode(method);
                      setShowInputMethodModal(true);
                    }}
                    familyMembers={familyMembers}
                    initialData={modalInitialData}
                  />
                </div>
              ) : showNotificationPanel && !selectedTodoForDetail ? (
                <NotificationPanel
                  variant="panel"
                  isOpen={true}
                  onClose={() => setShowNotificationPanel(false)}
                  todos={todos}
                  readNotificationIds={readNotificationIds}
                  readUpcomingNotificationIds={readUpcomingNotificationIds}
                  readPastNotificationIds={readPastNotificationIds}
                  onMarkAsRead={(todoId, notificationType) => {
                    if (notificationType === 'upcoming') {
                      setReadUpcomingNotificationIds(prev => new Set([...prev, todoId]));
                    } else {
                      setReadPastNotificationIds(prev => new Set([...prev, todoId]));
                    }
                  }}
                  onTodoClick={(todoId) => {
                    setShowTodoDetailFromNotification(true);
                    setSelectedTodoForDetail(todoId);
                    setShowNotificationPanel(false);
                  }}
                />
              ) : selectedTodoForDetail ? (
                <TodoDetailPanel
                  todo={todos.find(t => t.id === selectedTodoForDetail) || null}
                  onClose={() => setSelectedTodoForDetail(null)}
                  onEdit={(todo) => {
                    setEditingTodoId(todo.id);
                    setShowAddTodoModal(true);
                  }}
                  onDelete={deleteTodo}
                  onCompleteToggle={toggleTodoComplete}
                />
              ) : null}
            </>
          )
        }
      </div >

      {/* Mobile/Tablet Bottom Navigation - Hidden on desktop */}
      {
        !isDesktop && (
          <nav className="fixed bottom-0 left-0 right-0 bg-white border-t border-[#E5E7EB] z-40 safe-area-bottom">
            <div className="flex justify-around items-center h-16 max-w-[768px] mx-auto">
              <button
                onClick={() => setActiveTab("todo")}
                className={`flex flex-col items-center justify-center flex-1 h-full transition-colors ${activeTab === "todo" ? 'text-[#FF9B82]' : 'text-[#9CA3AF]'
                  }`}
              >
                <Check size={22} strokeWidth={activeTab === "todo" ? 2.5 : 2} className="mb-1" />
                <span className={`text-xs ${activeTab === "todo" ? 'font-medium' : ''}`}>ToDo</span>
              </button>
              <button
                onClick={() => setActiveTab("calendar")}
                className={`flex flex-col items-center justify-center flex-1 h-full transition-colors ${activeTab === "calendar" ? 'text-[#FF9B82]' : 'text-[#9CA3AF]'
                  }`}
              >
                <Calendar size={22} strokeWidth={activeTab === "calendar" ? 2.5 : 2} className="mb-1" />
                <span className={`text-xs ${activeTab === "calendar" ? 'font-medium' : ''}`}>캘린더</span>
              </button>
            </div>
          </nav>
        )
      }
    </div >
  );
}