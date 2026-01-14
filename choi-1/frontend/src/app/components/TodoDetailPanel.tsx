import React from "react";
import { X, Calendar, Clock, Tag, Bell, Repeat, MapPin, Edit2, Trash2, Check } from "lucide-react";
import { formatDuration } from "@/utils/formatDuration";

export interface TodoItem {
    id: string;
    title: string;
    date?: string;
    endDate?: string;
    time?: string;
    startTime?: string;
    endTime?: string;
    isAllDay?: boolean;
    category?: string;
    completed?: boolean;
    checklistItems?: string[];
    memo?: string;
    location?: string;
    hasNotification?: boolean;
    alarmTimes?: string[];
    notificationReminders?: { value: number; unit: string }[];
    repeatType?: string;
    postponeToNextDay?: boolean;
    duration?: number;
    memberId?: string;
    isRoutine?: boolean;
}

interface TodoDetailPanelProps {
    todo: TodoItem | null;
    onClose: () => void;
    onEdit: (todo: TodoItem) => void;
    onDelete: (id: string) => void;
    onCompleteToggle: (id: string) => void;
}

export function TodoDetailPanel({ todo, onClose, onEdit, onDelete, onCompleteToggle }: TodoDetailPanelProps) {
    const [isDeleteConfirming, setIsDeleteConfirming] = React.useState(false);

    if (!todo) {
        return (
            <div className="hidden xl:flex flex-col w-[380px] border-l border-[#F3F4F6] bg-white h-full items-center justify-center text-[#9CA3AF] animate-in fade-in duration-200">
                <div className="text-center p-6 bg-[#F9FAFB] rounded-2xl mx-8">
                    <div className="w-16 h-16 bg-[#F3F4F6] rounded-full flex items-center justify-center mx-auto mb-4">
                        <Calendar size={32} className="text-[#D1D5DB]" />
                    </div>
                    <p className="font-medium text-[#6B7280]">일정을 선택해주세요</p>
                    <p className="text-sm mt-1">상세 내용이 여기에 표시됩니다</p>
                </div>
            </div>
        );
    }

    const getCategoryColor = (category?: string) => {
        switch (category) {
            case "업무": return "bg-[#E0F2FE] text-[#0EA5E9] border-[#0EA5E9]";
            case "개인": return "bg-[#F3E8FF] text-[#9333EA] border-[#9333EA]";
            case "가족": return "bg-[#FCE7F3] text-[#EC4899] border-[#EC4899]";
            case "건강": return "bg-[#DCFCE7] text-[#22C55E] border-[#22C55E]";
            default: return "bg-[#F3F4F6] text-[#6B7280] border-[#6B7280]";
        }
    };

    return (
        <div className="hidden xl:flex flex-col w-[400px] border-l border-[#F3F4F6] bg-white h-full shadow-xl z-10 overflow-hidden animate-in slide-in-from-right duration-300">
            {/* Header */}
            <div className="px-6 py-5 border-b border-[#F3F4F6] flex items-start justify-between bg-white sticky top-0 z-10">
                <div className="flex-1 pr-4">
                    <div className="flex items-center gap-2 mb-2">
                        <span className={`px-2 py-0.5 rounded-full text-xs font-medium border ${getCategoryColor(todo.category)}`}>
                            {todo.category || '기타'}
                        </span>
                        {todo.isRoutine && (
                            <span className="px-2 py-0.5 rounded-full text-xs font-medium bg-[#FFF0EB] text-[#FF9B82] border border-[#FF9B82]">
                                루틴
                            </span>
                        )}
                    </div>
                    <h2 className={`text-xl font-bold break-words leading-tight ${todo.completed ? 'line-through text-[#9CA3AF]' : 'text-[#1F2937]'}`}>
                        {todo.title}
                    </h2>
                </div>
                <button onClick={onClose} className="p-2 hover:bg-[#F3F4F6] rounded-full transition-colors -mr-2 -mt-2">
                    <X size={20} className="text-[#9CA3AF]" />
                </button>
            </div>

            {/* Content */}
            <div className="flex-1 overflow-y-auto p-6 space-y-6">
                {/* Date & Time */}
                <div className="space-y-4">
                    <div className="flex items-start gap-4">
                        <div className="w-10 h-10 rounded-full bg-[#FFF0EB] flex items-center justify-center flex-shrink-0">
                            <Calendar size={20} className="text-[#FF9B82]" />
                        </div>
                        <div>
                            <h3 className="text-sm font-medium text-[#9CA3AF] mb-0.5">날짜</h3>
                            <p className="text-[#1F2937] font-medium">
                                {todo.date ? new Date(todo.date).toLocaleDateString('ko-KR', { year: 'numeric', month: 'long', day: 'numeric', weekday: 'long' }) : '날짜 없음'}
                            </p>
                            {todo.endDate && todo.endDate !== todo.date && (
                                <p className="text-sm text-[#6B7280] mt-1">
                                    ~ {new Date(todo.endDate).toLocaleDateString('ko-KR', { year: 'numeric', month: 'long', day: 'numeric', weekday: 'long' })}
                                </p>
                            )}
                        </div>
                    </div>

                    <div className="flex items-start gap-4">
                        <div className="w-10 h-10 rounded-full bg-[#F3F4F6] flex items-center justify-center flex-shrink-0">
                            <Clock size={20} className="text-[#6B7280]" />
                        </div>
                        <div>
                            <h3 className="text-sm font-medium text-[#9CA3AF] mb-0.5">시간</h3>
                            <p className="text-[#1F2937] font-medium">
                                {todo.isAllDay ? '하루 종일' : `${todo.startTime || '09:00'} ~ ${todo.endTime || '10:00'}`}
                            </p>
                            {todo.duration && !todo.isAllDay && (
                                <p className="text-sm text-[#6B7280] mt-1">
                                    {formatDuration(todo.duration)}
                                </p>
                            )}
                        </div>
                    </div>
                </div>

                {/* Location */}
                {todo.location && (
                    <div className="flex items-start gap-4">
                        <div className="w-10 h-10 rounded-full bg-[#ECFDF5] flex items-center justify-center flex-shrink-0">
                            <MapPin size={20} className="text-[#10B981]" />
                        </div>
                        <div>
                            <h3 className="text-sm font-medium text-[#9CA3AF] mb-0.5">장소</h3>
                            <p className="text-[#1F2937]">{todo.location}</p>
                        </div>
                    </div>
                )}

                {/* Memo */}
                {todo.memo && (
                    <div className="bg-[#F9FAFB] rounded-xl p-4 border border-[#F3F4F6]">
                        <h3 className="text-xs font-medium text-[#9CA3AF] uppercase mb-2">메모</h3>
                        <p className="text-sm text-[#1F2937] whitespace-pre-wrap leading-relaxed">{todo.memo}</p>
                    </div>
                )}

                {/* Checklist */}
                {todo.checklistItems && todo.checklistItems.length > 0 && (
                    <div>
                        <h3 className="text-sm font-medium text-[#1F2937] mb-3 flex items-center gap-2">
                            <Check size={16} className="text-[#10B981]" />
                            체크리스트
                        </h3>
                        <div className="space-y-2 bg-[#F9FAFB] p-3 rounded-xl border border-[#F3F4F6]">
                            {todo.checklistItems.map((item, index) => (
                                <div key={index} className="flex items-center gap-3 p-2 bg-white rounded-lg border border-[#E5E7EB]">
                                    <div className="w-1.5 h-1.5 rounded-full bg-[#FF9B82]" />
                                    <span className="text-sm text-[#4B5563]">{item}</span>
                                </div>
                            ))}
                        </div>
                    </div>
                )}
            </div>

            {/* Footer Actions */}
            <div className="p-6 border-t border-[#F3F4F6] bg-white space-y-3">
                <button
                    onClick={() => onCompleteToggle(todo.id)}
                    className={`w-full py-3.5 rounded-xl font-medium flex items-center justify-center gap-2 transition-all ${todo.completed
                        ? 'bg-[#F3F4F6] text-[#6B7280] hover:bg-[#E5E7EB]'
                        : 'bg-[#10B981] text-white hover:bg-[#059669] shadow-lg hover:shadow-xl'
                        }`}
                >
                    <Check size={20} />
                    {todo.completed ? '완료 취소' : '완료하기'}
                </button>

                <div className="flex gap-3">
                    <button
                        onClick={() => onEdit(todo)}
                        className="flex-1 py-3 rounded-xl font-medium border border-[#E5E7EB] text-[#1F2937] hover:bg-[#F9FAFB] flex items-center justify-center gap-2 transition-colors"
                    >
                        <Edit2 size={18} className="text-[#6B7280]" />
                        수정
                    </button>
                    <button
                        onClick={() => {
                            if (isDeleteConfirming) {
                                onDelete(todo.id);
                            } else {
                                setIsDeleteConfirming(true);
                                // 3초 후 초기화
                                setTimeout(() => setIsDeleteConfirming(false), 3000);
                            }
                        }}
                        onMouseLeave={() => setIsDeleteConfirming(false)}
                        className={`flex-1 py-3 rounded-xl font-medium border flex items-center justify-center gap-2 transition-all ${isDeleteConfirming
                                ? "bg-[#EF4444] border-[#EF4444] text-white hover:bg-[#DC2626]"
                                : "border-[#FEE2E2] text-[#EF4444] hover:bg-[#FEF2F2]"
                            }`}
                    >
                        <Trash2 size={18} className={isDeleteConfirming ? "text-white" : ""} />
                        {isDeleteConfirming ? "확인" : "삭제"}
                    </button>
                </div>
            </div>
        </div>
    );
}
