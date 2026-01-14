import { ArrowLeft, Tag, Check, Plus, MoreVertical } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";

interface CategoryManagementScreenProps {
    isOpen: boolean;
    onClose: () => void;
}

export function CategoryManagementScreen({ isOpen, onClose }: CategoryManagementScreenProps) {
    // 초기 카테고리 데이터 (하드코딩) - 백엔드 API가 있다면 교체 필요
    const [categories, setCategories] = useState([
        { name: '공부', color: 'bg-[#E0F2FE] border-l-[#0EA5E9]', text: 'text-[#0EA5E9]' },
        { name: '업무', color: 'bg-[#F3E8FF] border-l-[#A855F7]', text: 'text-[#A855F7]' },
        { name: '약속', color: 'bg-[#FCE7F3] border-l-[#EC4899]', text: 'text-[#EC4899]' },
        { name: '생활', color: 'bg-[#D1FAE5] border-l-[#10B981]', text: 'text-[#10B981]' },
        { name: '건강', color: 'bg-[#FFF0EB] border-l-[#FF9B82]', text: 'text-[#FF9B82]' },
        { name: '구글', color: 'bg-[#E8F5E9] border-l-[#00085c]', text: 'text-[#00085c]' },
        { name: '기타', color: 'bg-[#FEF3C7] border-l-[#F59E0B]', text: 'text-[#F59E0B]' },
    ]);

    if (!isOpen) return null;

    return (
        <div className="fixed inset-0 bg-white z-50 flex flex-col max-w-[375px] mx-auto">
            {/* Header */}
            <div className="bg-white px-4 py-4 flex items-center gap-3 border-b border-[#F3F4F6]">
                <button onClick={onClose} className="p-1">
                    <ArrowLeft size={24} className="text-[#1F2937]" />
                </button>
                <h1 className="flex-1 font-semibold text-[#1F2937]">카테고리</h1>
                <button
                    onClick={() => toast.info("카테고리 추가 기능은 준비 중입니다.")}
                    className="p-1"
                >
                    <Plus size={24} className="text-[#1F2937]" />
                </button>
            </div>

            {/* Content */}
            <div className="flex-1 overflow-y-auto bg-[#FAFAFA] p-4">
                <div className="bg-white rounded-xl shadow-sm border border-[#E5E7EB] overflow-hidden">
                    {categories.map((category, index) => (
                        <div
                            key={category.name}
                            className={`flex items-center justify-between px-4 py-3 ${index !== categories.length - 1 ? 'border-b border-[#F3F4F6]' : ''
                                }`}
                        >
                            <div className="flex items-center gap-3">
                                <div className={`w-3 h-3 rounded-full ${category.color.split(' ')[1].replace('border-l-', 'bg-')}`} />
                                <span className="font-medium text-[#1F2937]">{category.name}</span>
                            </div>
                            <button className="p-2 text-[#9CA3AF] hover:text-[#1F2937]">
                                <MoreVertical size={18} />
                            </button>
                        </div>
                    ))}
                </div>

                <p className="text-xs text-[#9CA3AF] mt-4 text-center">
                    * 기본 카테고리는 수정하거나 삭제할 수 없습니다.
                </p>
            </div>
        </div>
    );
}
