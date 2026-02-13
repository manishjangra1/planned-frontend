"use client"

interface TabButtonProps {
  tab: { id: string; label: string };
  isActive: boolean;
  onClick: () => void;
}

const TabButton = ({ tab, isActive, onClick }: TabButtonProps) => (
  <button
    onClick={onClick}
    className={`relative px-3 sm:px-4 py-2 rounded-lg text-[12px] sm:text-[13px] font-semibold tracking-wide transition-all whitespace-nowrap flex-shrink-0
      ${isActive
        ? "bg-[#425586] text-white shadow-sm"
        : "text-gray-500 hover:text-gray-800 hover:bg-gray-50"}
    `}
  >
    {tab.label}
  </button>
)

export default TabButton
