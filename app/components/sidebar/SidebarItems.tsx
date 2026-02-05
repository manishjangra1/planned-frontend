'use client';

import React, { useState } from "react";
import { ChevronRight, Lock } from "lucide-react";
import { useRouter } from "next/navigation";
import { getSidebarItemClasses } from "@/app/helper/sidebar.helper";
import { usePackageFeatures } from "@/app/hooks/usePackageFeatures";
import { Dialog, DialogActions, DialogContent, DialogTitle, Tooltip } from "@mui/material";
import Button from "../ui/Button";

interface SidebarItemProps {
  item: SidebarItem;
  isCollapsed: boolean;
  isActive: boolean;
  activeSubSection: string;
  onItemClick: (item: SidebarItem) => void;
  onSubItemClick: (subItem: SidebarItem) => void;
  onCloseSidebar?: () => void;
}

const SidebarItem: React.FC<SidebarItemProps> = ({
  item,
  isCollapsed,
  isActive,
  activeSubSection,
  onItemClick,
  onSubItemClick,
  onCloseSidebar,
}) => {
  const { canUse } = usePackageFeatures();
  const router = useRouter();

  const [showUpgradeDialog, setShowUpgradeDialog] = useState(false);

  const handleLockedClick = (e: React.MouseEvent) => {
    e.stopPropagation();
    setShowUpgradeDialog(true);
  };

  const handleUpgrade = () => {
    router.push("/plans");
    setShowUpgradeDialog(false);
  };

  const lockReason = item?.lockReason || (item?.subItems?.find((s: any) => s.isLocked)?.lockReason);
  const isPermissionLocked = lockReason === "permission_required";

  console.log(`Item:::`, item);


  // Check if item is locked due to plan requirement or feature requirement
  const isItemLocked = item?.isLocked || (item?.requiredFeature && !canUse(item?.requiredFeature as any));
  console.log("isItemLocked:", item.label, isItemLocked, "isLocked:", item?.isLocked, "requiredFeature:", item?.requiredFeature);
  // console.log("canUse:", canUse(item?.requiredFeature));

  return (
    <div>
      <Tooltip
        title={isCollapsed ? item.label : (isItemLocked ? (isPermissionLocked ? "Access Restricted" : "Upgrade your plan to access this feature") : "")}
        placement="right"
        arrow
      >
        <button
          // onClick={isItemLocked ? handleLockedClick : () => onItemClick(item)}
          onClick={(e) => {
            if (isItemLocked) {
              handleLockedClick(e);
            } else {
              onItemClick(item);
              if (window.innerWidth < 1280 && onCloseSidebar) {
                onCloseSidebar(); // ✅ close sidebar on mobile
              }
            }
          }}
          className={getSidebarItemClasses(isActive, isCollapsed, false, isItemLocked)}
          aria-label={item.label}
        >
          <item.icon className={`${isCollapsed ? 'w-6 h-6' : 'w-5 h-5'} flex-shrink-0 transition-transform duration-300 group-hover:scale-110`} aria-hidden="true" />
          {!isCollapsed && (
            <span className="font-medium">{item.label}</span>
          )}
          {!isCollapsed && item.subItems && (
            <ChevronRight className="w-5 h-5 ml-auto" aria-hidden="true" />
          )}
          {!isCollapsed && isItemLocked && (
            <Lock className="w-4 h-4 ml-auto text-white" />
          )}
        </button>
      </Tooltip>

      {!isCollapsed && item.subItems && isActive && (
        <div className="ml-4 mt-1 space-y-1">
          {item.subItems.map((subItem: any) => {
            const isSubItemLocked =
              subItem?.isLocked || (subItem?.requiredFeature && !canUse(subItem.requiredFeature));
            return (
              <Tooltip
                key={subItem.id}
                title={isSubItemLocked ? "Upgrade your plan to access this feature" : ""}
                placement="right"
                arrow
              >
                <button
                  onClick={(e) => {
                    if (isSubItemLocked) {
                      handleLockedClick(e);
                    } else {
                      onSubItemClick(subItem);
                      if (window.innerWidth < 1280 && onCloseSidebar) {
                        onCloseSidebar(); // ✅ close sidebar on mobile
                      }
                    }
                  }}
                  className={getSidebarItemClasses(
                    activeSubSection === subItem.id,
                    false,
                    true,
                    isSubItemLocked
                  )}
                  aria-label={subItem.label}
                >
                  <subItem.icon className="w-4 h-4" aria-hidden="true" />
                  <span className="text-sm">{subItem.label}</span>
                  {isSubItemLocked && (
                    <Lock className="w-4 h-4 ml-auto text-white" />
                  )}
                </button>
              </Tooltip>
            );
          })}
        </div>
      )}

      <Dialog open={showUpgradeDialog} onClose={() => setShowUpgradeDialog(false)}>
        <DialogContent>
          <DialogTitle className="!px-0 !text-[24px] md:!text-[28px] !font-semibold ">
            {isPermissionLocked ? "Access Restricted" : "Upgrade Required"}
          </DialogTitle>
          <p className="text-sm text-gray-600">
            {isPermissionLocked
              ? "You do not have permission to access this module. Please contact the main administrator to request access."
              : "This feature is not available in your current plan. Please upgrade your plan to access it."}
          </p>
          <DialogActions className="mt-4">
            <Button variant="outline" onClick={() => setShowUpgradeDialog(false)}>
              {isPermissionLocked ? "Close" : "Cancel"}
            </Button>
            {!isPermissionLocked && <Button onClick={handleUpgrade}>Go to Plans</Button>}
          </DialogActions>
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default SidebarItem;
