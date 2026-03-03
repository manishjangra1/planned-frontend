'use client';

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ChevronRight, Lock } from "lucide-react";
import { getSidebarItemClasses } from "@/app/helper/sidebar.helper";
import { usePackageFeatures } from "@/app/hooks/usePackageFeatures";
import { Dialog, DialogActions, DialogContent, DialogTitle, Tooltip } from "@mui/material";
import Button from "../ui/Button";

interface SidebarItemProps {
  item: SidebarItem;
  isCollapsed: boolean;
  isActive: boolean;
  isExpanded: boolean;
  activeSubSection: string;
  onItemClick: (item: SidebarItem) => void;
  onSubItemClick: (subItem: SidebarItem) => void;
}

const SidebarItem: React.FC<SidebarItemProps> = ({
  item,
  isCollapsed,
  isActive,
  isExpanded,
  activeSubSection,
  onItemClick,
  onSubItemClick,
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

  const isItemLocked = item?.isLocked || (item?.requiredFeature && !canUse(item?.requiredFeature as any));

  // Determine rendering mode:
  // - Locked items → button (shows upgrade dialog)
  // - Items with subItems → button (toggles accordion)
  // - Items with URL → Link (semantic navigation with prefetch)
  const shouldRenderAsLink = !isItemLocked && !item.subItems && item.url;

  const itemClasses = getSidebarItemClasses(isActive, isCollapsed, false, isItemLocked);

  const tooltipTitle = isCollapsed
    ? item.label
    : isItemLocked
      ? (isPermissionLocked ? "Access Restricted" : "Upgrade your plan to access this feature")
      : "";

  // Shared content for both Link and button renders
  const itemContent = (
    <>
      <item.icon className={`${isCollapsed ? 'w-6 h-6' : 'w-5 h-5'} flex-shrink-0 transition-transform duration-300 group-hover:scale-110`} aria-hidden="true" />
      {!isCollapsed && (
        <span className="font-medium">{item.label}</span>
      )}
      {!isCollapsed && item.subItems && (
        <ChevronRight className={`w-5 h-5 ml-auto transition-transform duration-250 ease-in-out ${isExpanded ? 'rotate-90' : ''}`} aria-hidden="true" />
      )}
      {!isCollapsed && isItemLocked && (
        <Lock className="w-4 h-4 ml-auto text-white" />
      )}
    </>
  );

  return (
    <div>
      <Tooltip title={tooltipTitle} placement="right" arrow>
        {shouldRenderAsLink ? (
          <Link
            href={item.url!}
            onClick={() => onItemClick(item)}
            className={itemClasses}
            aria-label={item.label}
          >
            {itemContent}
          </Link>
        ) : (
          <button
            onClick={(e) => {
              if (isItemLocked) {
                handleLockedClick(e);
              } else {
                onItemClick(item);
              }
            }}
            className={itemClasses}
            aria-label={item.label}
          >
            {itemContent}
          </button>
        )}
      </Tooltip>

      {/* Sub-items accordion with open/collapse animation */}
      {!isCollapsed && item.subItems && (
        <div
          className="grid transition-[grid-template-rows] duration-250 ease-in-out"
          style={{ gridTemplateRows: isExpanded ? "1fr" : "0fr" }}
          aria-hidden={!isExpanded}
        >
          <div className="min-h-0 overflow-hidden">
            <div
              className={`ml-4 mt-1 space-y-1 transition-opacity duration-200 ease-out ${isExpanded ? "opacity-100" : "opacity-0"}`}
            >
              {item.subItems.map((subItem: any) => {
            const isSubItemLocked =
              subItem?.isLocked || (subItem?.requiredFeature && !canUse(subItem.requiredFeature));
            const shouldRenderSubAsLink = !isSubItemLocked && subItem.url;
            const subItemClasses = getSidebarItemClasses(
              activeSubSection === subItem.id,
              false,
              true,
              isSubItemLocked
            );

            const subContent = (
              <>
                <subItem.icon className="w-4 h-4" aria-hidden="true" />
                <span className="text-sm">{subItem.label}</span>
                {isSubItemLocked && (
                  <Lock className="w-4 h-4 ml-auto text-white" />
                )}
              </>
            );

            return (
              <Tooltip
                key={subItem.id}
                title={isSubItemLocked ? "Upgrade your plan to access this feature" : ""}
                placement="right"
                arrow
              >
                {shouldRenderSubAsLink ? (
                  <Link
                    href={subItem.url!}
                    onClick={() => onSubItemClick(subItem)}
                    className={subItemClasses}
                    aria-label={subItem.label}
                  >
                    {subContent}
                  </Link>
                ) : (
                  <button
                    onClick={(e) => {
                      if (isSubItemLocked) {
                        handleLockedClick(e);
                      } else {
                        onSubItemClick(subItem);
                      }
                    }}
                    className={subItemClasses}
                    aria-label={subItem.label}
                  >
                    {subContent}
                  </button>
                )}
              </Tooltip>
            );
          })}
            </div>
          </div>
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

export default React.memo(SidebarItem);
