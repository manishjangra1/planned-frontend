import { useAppSelector } from "@/app/store/hooks";
import { getUserInfoData } from "@/app/store/reducers/life.selector";
import { FileText, Music, Plus, VideoIcon, Image as ImageIcon } from "lucide-react";
const tabs = [
    { id: 'image', label: 'Image', icon: ImageIcon },
    { id: 'video', label: 'Video', icon: VideoIcon },
    { id: 'text', label: 'Text', icon: FileText },
    { id: 'audio', label: 'Audio', icon: Music }
];

const CustomTabs = ({
    activeTab,
    setActiveTab,
    handleAddNew,
    isAdd = true,
}: {
    activeTab: string;
    setActiveTab: any;

    handleAddNew?: () => void;
    isAdd?: boolean;
}) => {
    const role = useAppSelector(getUserInfoData)?.role;

    // For slideshow, only show image and text tabs
    const slideshowTabs = tabs.filter(tab => tab.id === "image" || tab.id === "text");

    const visibleTabs = (role === "admin" || role === "sub_admin")
        ? tabs.filter(tab => tab.id === "image" || tab.id === "video")
        : isAdd ? tabs : slideshowTabs; // Use slideshowTabs when not adding (for slideshow modals)
    return (
        <div className="bg-white/90 backdrop-blur-sm md:rounded-3xl rounded-[15px] shadow-xl md:p-6 py-3 px-4 mb-6 border border-blue-100">
            <div className="flex items-center justify-between gap-3">
                <div className="flex space-x-2  overflow-x-auto overflow-y-hidden ">
                    {visibleTabs.map((tab): any => (
                        <button
                            key={tab.id}
                            onClick={() => setActiveTab(tab.id)}
                            className={`flex items-center space-x-2 cursor-pointer px-6 py-3 rounded-xl font-medium transition-all duration-300 ${activeTab === tab.id
                                ? 'bg-gradient-to-r from-blue-500 to-indigo-600 text-white shadow-lg'
                                : 'text-gray-600 hover:bg-blue-50/40 hover:text-blue-600'
                                }`}
                        >
                            <tab.icon className="w-4 h-4" />
                            <span>{tab.label}</span>
                        </button>
                    ))}
                </div>
                <div className="flex gap-1">


                    {isAdd && (

                        <button
                            onClick={handleAddNew}
                            className="flex items-center space-x-2 px-6 cursor-pointer py-3 bg-gradient-to-r from-blue-500 to-indigo-600 text-white rounded-xl font-medium shadow-lg hover:shadow-xl transition-all duration-300"
                        >
                            <span>Add</span>
                            <Plus className="w-5 h-5" />
                        </button>)
                    }
                </div>

            </div>
        </div>
    );
};

export default CustomTabs;
