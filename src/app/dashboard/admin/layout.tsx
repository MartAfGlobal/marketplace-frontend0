"use client";

import React, { useState, useEffect } from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import Link from "next/link";
import { StaticImageData } from "next/image";
import {
  LayoutDashboard,
  Users,
  ShieldCheck,
  ShoppingBag,
  ShoppingCart,
  Headset,
  FileText,
  UserSquare2,
  ChevronDown,
  Search,
  Bell,
  Menu,
  X,
  User,
  LogOut,
  Store,
  Package,
  Wallet,
  RotateCcw,
  Activity,
  History,
  HeartPulse,
  ClipboardCheck,
  Settings as SettingsIcon,
} from "lucide-react";
import { AnimatePresence, motion } from "framer-motion";
import { useDispatch, useSelector } from "react-redux";
import { RootState } from "@/store";
import { AdminDetails } from "@/helpers/admin/adminHelper";
import { useLogout } from "@/utils/logout";
import { useTokenExpiration } from "@/hooks/useTokenExpiration";
import LogoutConfirmModal from "@/components/ui/Modals/LogoutConfirmModal";
import ConfirmModal from "@/components/ui/Modals/comfirmation-modal";
import Image from "next/image";
import LogoPurple from "@/assets/Logos/Digital/SVGs/icon-64px-primary.svg";
import SearchInput from "@/components/ui/landindPage/Header/SearchInput";
import DefaultNofication from "@/assets/icons/bellNotification.svg";
import UserIcon from "@/assets/icons/userIcon.svg";
import BuyerIcon from "@/assets/admin/activeBuyerIcon.svg";
import InactiveBuyerIcon from "@/assets/admin/inActiveBuyerIcon.svg";
import activeSellerIcon from "@/assets/admin/activeSellerIcon.svg";
import SellerIcon from "@/assets/icons/sellerIcon.svg";
import OverviewIcon from "@/assets/icons/admin/overviewIcon.svg";
import ActiveOverviewIcon from "@/assets/icons/admin/overviewIcon.svg";
import UsersIcon from "@/assets/icons/admin/usersIcon.svg";
import VerificationsIcon from "@/assets/icons/admin/verificatioIcon.svg";
import ActiveVerificationsIcon from "@/assets/admin/activeKYC.svg";
import ProductsIcon from "@/assets/icons/admin/products.svg";
import OrdersIcon from "@/assets/icons/admin/orders.svg";
import RefundIcon from "@/assets/icons/refund.svg";
import SupportIcon from "@/assets/icons/admin/supportIcon.svg";
import ReportsIcon from "@/assets/icons/admin/ReportIcon.svg";
import StaffIcon from "@/assets/icons/admin/staffIcon.svg";
import NoAccess from "@/components/admin-components/NoAccess";
import { LoadingSpinner } from "@/components/ui/loading-spinner";
import { useAdminAccess, useLoadAdminAccess } from "@/helpers/admin/useAdminAccess";
import type { PermissionCategoryKey } from "@/types/admin";
import FinancesIcon from "@/assets/icons/admin/financesIcon.svg";
import FinanceOverviewIcon from "@/assets/icons/admin/financeOverview.svg";
import FinanceOverviewActiveIcon from "@/assets/icons/admin/financeOverviewActive.svg";
import FinanceTransactionsIcon from "@/assets/icons/admin/financeTransactions.svg";
import FinanceTransactionsActiveIcon from "@/assets/icons/admin/financeTransactionsActive.svg";
import FinanceTaxIcon from "@/assets/icons/admin/financeTax.svg";
import FinanceTaxActiveIcon from "@/assets/icons/admin/financeTaxActive.svg";
import FinancePayoutIcon from "@/assets/icons/admin/financePayout.svg";
import FinancePayoutActiveIcon from "@/assets/icons/admin/financePayoutActive.svg";
import FinanceTppIcon from "@/assets/icons/admin/financeTpp.svg";
import FinanceEscrowIcon from "@/assets/icons/admin/financeEscrow.svg";
import FinanceEscrowActiveIcon from "@/assets/icons/admin/financeEscrowActive.svg";
import FinanceEarningsIcon from "@/assets/icons/admin/financeEarnings.svg";
import FinanceEarningsActiveIcon from "@/assets/icons/admin/financeEarningsActive.svg";
import FinanceTppActiveIcon from "@/assets/icons/admin/financeTppActive.svg";
import ProductBoxIcon from "@/assets/icons/productBox.svg";
import ProductListin from "@/assets/admin/productlistings.svg";
import Categories from "@/assets/admin/Prodcategories.svg";
import ActiveCategories from "@/assets/admin/activeProductCategory.svg";
import { LayoutGrid } from "lucide-react";
import NotificationTray from "@/components/ui/notifications/NotificationTray";
import type { NotificationTrayItem } from "@/components/ui/notifications/NotificationTray";

interface SidebarItem {
  name: string;
  activeIcon?: React.ComponentType<any> | StaticImageData;
  icon?: React.ComponentType<any> | StaticImageData;
  path: string;
  subItems?: {
    name: string;
    path: string;
    activeIcon?: React.ComponentType<any> | StaticImageData;
    icon?: React.ComponentType<any> | StaticImageData;
  }[];
}

// Which permission category a menu group needs. Overview has none: every staff
// member lands there. Sub-items share their group's category.
const ITEM_CATEGORY: Record<string, PermissionCategoryKey> = {
  Users: "USERS",
  Verifications: "VERIFICATIONS",
  Products: "PRODUCTS",
  Orders: "ORDERS",
  Support: "SUPPORT",
  Finances: "FINANCES",
  Reports: "REPORTS",
  Staff: "STAFF",
  Waitlist: "USERS",
};

// URL prefix -> category, for a staff member who types a restricted URL directly.
const PATH_CATEGORY: [string, PermissionCategoryKey][] = [
  ["/dashboard/admin/users", "USERS"],
  ["/dashboard/admin/verifications", "VERIFICATIONS"],
  ["/dashboard/admin/products", "PRODUCTS"],
  ["/dashboard/admin/categories", "PRODUCTS"],
  ["/dashboard/admin/orders", "ORDERS"],
  ["/dashboard/admin/disputes", "ORDERS"],
  ["/dashboard/admin/support", "SUPPORT"],
  ["/dashboard/admin/support-department", "SUPPORT"],
  ["/dashboard/admin/finances", "FINANCES"],
  ["/dashboard/admin/finance", "FINANCES"],
  ["/dashboard/admin/reports", "REPORTS"],
  ["/dashboard/admin/staff", "STAFF"],
  ["/dashboard/admin/waitlist", "USERS"],
];

const requiredCategory = (path: string) =>
  PATH_CATEGORY.find(([prefix]) => path === prefix || path.startsWith(prefix + "/"))?.[1];

const isIconComponent = (
  icon: React.ComponentType<any> | StaticImageData,
): icon is React.ComponentType<any> => {
  // A plain function component (typeof === "function") -- but lucide-react
  // icons are React.forwardRef components, which are OBJECTS at runtime
  // (typeof === "object"), so that check alone misclassified every lucide
  // icon as StaticImageData and fed it to next/image's src prop, which
  // silently renders an <img> with no src. StaticImageData always has a
  // `src` string; a forwardRef component never does -- check for that
  // instead of `typeof`.
  if (typeof icon === "function") return true;
  return typeof icon === "object" && icon !== null && !("src" in icon);
};

const renderSidebarIcon = (
  icon: React.ComponentType<any> | StaticImageData,
  alt: string,
  className?: string,
  width = 18,
  height = 18,
) => {
  if (isIconComponent(icon)) {
    const Icon = icon;
    return <Icon className={className} />;
  }

  return (
    <Image
      src={icon}
      alt={alt}
      width={width}
      height={height}
      className={className}
    />
  );
};

export default function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const router = useRouter();
  const dispatch = useDispatch();
  useTokenExpiration();
  // Load the server-managed role permissions once for this admin session before exposing restricted navigation.
  useLoadAdminAccess();
  const { loaded: accessLoaded, can, isFullAccess, isSuperUser } = useAdminAccess();
  const logout = useLogout(dispatch);
  const [mobileSidebarOpen, setMobileSidebarOpen] = useState(false);
  const [userOpen, setUserOpen] = useState(false);
  const [notifOpen, setNotifOpen] = useState(false);
  const [logoutModalOpen, setLogoutModalOpen] = useState(false);
  const [clearNotifsModalOpen, setClearNotifsModalOpen] = useState(false);
  const [clearingNotifs, setClearingNotifs] = useState(false);

  const {
    fetchAdminNotifications,
    fetchAdminNotificationUnreadCount,
    markAdminNotificationRead,
    markAllAdminNotificationsRead,
    clearAdminNotifications,
  } = AdminDetails();
  const { notifications, unreadCount } = useSelector(
    (state: RootState) => state.adminNotifications,
  );

  useEffect(() => {
    fetchAdminNotificationUnreadCount();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleNotifOpen = () => {
    setNotifOpen((prev) => {
      const next = !prev;
      if (next) fetchAdminNotifications(1);
      return next;
    });
  };

  const handleNotifItemClick = (
    notif: Pick<NotificationTrayItem, "id" | "is_read" | "link">,
  ) => {
    if (!notif.is_read) markAdminNotificationRead(notif.id);
    setNotifOpen(false);
    if (notif.link) router.push(notif.link);
  };
  const [expandedItems, setExpandedItems] = useState<
    Record<string, boolean | undefined>
  >({});

  const handleClearAllConfirm = () => {
    setClearingNotifs(true);
    clearAdminNotifications(
      () => {
        setClearingNotifs(false);
        setClearNotifsModalOpen(false);
      },
      () => setClearingNotifs(false),
    );
  };

  const sidebarItems: SidebarItem[] = [
    {
      name: "Overview",
      icon: OverviewIcon,
      activeIcon: ActiveOverviewIcon,
      path: "/dashboard/admin",
    },
    {
      name: "Users",
      icon: UsersIcon,
      activeIcon: UsersIcon,
      path: "/dashboard/admin/users",
      subItems: [
        {
          name: "Buyers",
          path: "/dashboard/admin/users?type=buyers",
          icon: InactiveBuyerIcon,
          activeIcon: BuyerIcon,
        },

        {
          name: "Sellers",
          path: "/dashboard/admin/users?type=sellers",
          icon: SellerIcon,
          activeIcon: activeSellerIcon,
        },
      ],
    },
    {
      name: "Verifications",
      icon: VerificationsIcon,
      activeIcon: ActiveVerificationsIcon,
      path: "/dashboard/admin/verifications",
    },
    {
      name: "Products",
      icon: ProductsIcon,
      path: "/dashboard/admin/products",
      subItems: [
        {
          name: "Product Listings",
          path: "/dashboard/admin/products?type=listings",
          icon: InactiveBuyerIcon,
          activeIcon: BuyerIcon,
        },
        {
          name: "Categories",
          path: "/dashboard/admin/categories",
          icon: Categories,
          activeIcon: ActiveCategories,
        },
      ],
    },
    {
      name: "Orders",
      icon: OrdersIcon,
      path: "/dashboard/admin/orders",
      subItems: [
        {
          name: "All Orders",
          path: "/dashboard/admin/orders?type=all-orders",
          icon: InactiveBuyerIcon,
          activeIcon: BuyerIcon,
        },
        {
          name: "Refund & Dispute",
          path: "/dashboard/admin/orders/refund-dispute",
          icon: Categories,
          activeIcon: ActiveCategories,
        },
      ],
    },
    { name: "Support", icon: SupportIcon, path: "/dashboard/admin/support" },
    {
      name: "Finances",
      icon: FinancesIcon,
      path: "/dashboard/admin/finances",
      subItems: [
        {
          name: "Overview",
          path: "/dashboard/admin/finances",
          icon: FinanceOverviewIcon,
          activeIcon: FinanceOverviewActiveIcon,
        },
        {
          name: "Transactions",
          path: "/dashboard/admin/finances/transactions",
          icon: FinanceTransactionsIcon,
          activeIcon: FinanceTransactionsActiveIcon,
        },
        {
          name: "Tax & compliance",
          path: "/dashboard/admin/finances/tax-compliance",
          icon: FinanceTaxIcon,
          activeIcon: FinanceTaxActiveIcon,
        },
        {
          name: "Payout management",
          path: "/dashboard/admin/finances/payouts",
          icon: FinancePayoutIcon,
          activeIcon: FinancePayoutActiveIcon,
        },
        {
          name: "Escrow release",
          path: "/dashboard/admin/finances/escrow",
          icon: FinanceEscrowIcon,
          activeIcon: FinanceEscrowActiveIcon,
        },
        {
          name: "Martaf earnings",
          path: "/dashboard/admin/finances/earnings",
          icon: FinanceEarningsIcon,
          activeIcon: FinanceEarningsActiveIcon,
        },
        {
          name: "TPP financials",
          path: "/dashboard/admin/finances/tpp",
          icon: FinanceTppIcon,
          activeIcon: FinanceTppActiveIcon,
        },
      ],
    },
    {
      name: "Reports",
      icon: ReportsIcon,
      path: "/dashboard/admin/reports",
      subItems: [
        { name: "Sales & Orders", path: "/dashboard/admin/reports/sales-orders", icon: ShoppingCart },
        { name: "Buyers", path: "/dashboard/admin/reports/buyers", icon: Users },
        { name: "Sellers", path: "/dashboard/admin/reports/sellers", icon: Store },
        { name: "Admin Staff", path: "/dashboard/admin/reports/admin-staff", icon: UserSquare2 },
        { name: "Products", path: "/dashboard/admin/reports/products-inventory", icon: Package },
        { name: "Payments", path: "/dashboard/admin/reports/payments-revenue", icon: Wallet },
        { name: "Refunds", path: "/dashboard/admin/reports/refunds-disputes", icon: RotateCcw },
        { name: "Operations", path: "/dashboard/admin/reports/marketplace-operations", icon: Activity },
        { name: "Activity Log", path: "/dashboard/admin/reports/activity-log", icon: History },
        { name: "System Health", path: "/dashboard/admin/reports/system-health", icon: HeartPulse },
        { name: "Audits", path: "/dashboard/admin/reports/audits", icon: ClipboardCheck },
      ],
    },
    {
      name: "Staff",
      icon: StaffIcon,
      path: "/dashboard/admin/staff",
      subItems: [
        {
          name: "Staff management",
          path: "/dashboard/admin/staff",
        },
        {
          name: "Roles & permissions",
          path: "/dashboard/admin/staff/roles-permissions",
        },
      ],
    },
    {
      name: "Platform settings",
      icon: SettingsIcon,
      path: "/dashboard/admin/settings",
    },
    {
      name: "Waitlist",
      icon: LayoutGrid,
      path: "/dashboard/admin/waitlist",
      subItems: [
        {
          name: "Buyers",
          path: "/dashboard/admin/waitlist/buyers",
          icon: InactiveBuyerIcon,
          activeIcon: BuyerIcon,
        },
        {
          name: "Sellers",
          path: "/dashboard/admin/waitlist/sellers",
          icon: SellerIcon,
          activeIcon: activeSellerIcon,
        },
        {
          name: "Investors",
          path: "/dashboard/admin/waitlist/investors",
          icon: UserSquare2,
        },
      ],
    },
  ];

  // Show every section granted by the server matrix, regardless of the current route.
  // Keep the waitlist restricted to full-access admins and fail closed until access loads.
  const filteredSidebarItems = sidebarItems.filter(
    (item) =>
      (item.name !== "Waitlist" || isFullAccess) &&
      // Platform settings is superuser-only (real Django superuser), not
      // category-gated -- matches the backend's IsSuperUser enforcement.
      (item.name !== "Platform settings" || isSuperUser) &&
      (!ITEM_CATEGORY[item.name] || can(ITEM_CATEGORY[item.name])),
  );

  const toggleExpand = (name: string) => {
    setExpandedItems((prev) => ({
      ...prev,
      [name]: !prev[name],
    }));
  };

  const normalizePath = (path: string) => path.split("?")[0];

  const isItemActive = (item: SidebarItem) => {
    if (item.name === "Overview") {
      // Check if it is exact /dashboard/admin or operational/it/finance/support-department index pages
      return (
        pathname === "/dashboard/admin" ||
        pathname === "/dashboard/admin/operational" ||
        pathname === "/dashboard/admin/it" ||
        pathname === "/dashboard/admin/support-department" ||
        pathname === "/dashboard/admin/finance"
      );
    }

    if (pathname.startsWith(item.path)) return true;

    if (item.subItems) {
      return item.subItems.some((sub) => {
        const normalizedSubPath = normalizePath(sub.path);
        return normalizePath(pathname).startsWith(normalizedSubPath);
      });
    }

    return false;
  };

  const sidebarContent = (
    <div className="flex flex-col h-full  w-full max-w-56 ">
      <p className="text-sm font-MontserratSemiBold pl-6 pb-4">Menu</p>

      {/* Navigation Items */}
      <nav className="flex-1  space-y-4 overflow-y-auto scrollbar-hide px-1">
        {filteredSidebarItems.map((item) => {
          const hasSubItems = !!item.subItems;
          const active = isItemActive(item);
          const isExpanded = expandedItems[item.name];
          const isOpen = isExpanded ?? active;
          const sidebarIcon = active
            ? item.activeIcon ?? item.icon
            : item.icon ?? item.activeIcon;

          return (
            <div key={item.name} className="space-y-1 ">
              {hasSubItems ? (
                <div>
                  <button
                    onClick={() => toggleExpand(item.name)}
                    className={`group w-full flex items-center truncate justify-between text-sm px-6 py-3.5 text-nowrap hover:bg-[#6A0DAD] hover:text-white bg-ffffff rounded-c24 transition-all font-MontserratSemiBold ${
                      active ? "  " : "text-000000/68   "
                    }`}
                  >
                    <div className="flex items-center gap-3.5">
                      {item.icon && (
                        <div className="w-6 h-6 flex-shrink-0">
                          {renderSidebarIcon(
                            item.icon,
                            `${item.name} Icon`,
                            "w-4.5 h-4.5 group-hover:brightness-0 group-hover:invert",
                          )}
                        </div>
                      )}

                      <span>{item.name}</span>
                    </div>
                    <ChevronDown
                      className={`w-3.5 h-3.5 text-black group-hover:text-white transition-transform duration-200 ${isOpen ? "rotate-180" : ""}`}
                    />
                  </button>

                  {/* Subitems */}
                  {isOpen && (
                    <div
                      className={`${item.name === "Finances" ? "pl-4" : "pl-8"} mt-2 space-y-2.5 animate-in fade-in slide-in-from-top-1 duration-200`}
                    >
                      {item.subItems!.map((sub) => {
                        const queryType = searchParams.get("type");
                        let isSubActive = false;

                        if (pathname.startsWith("/dashboard/admin/users")) {
                          if (sub.path.includes("buyers")) {
                            isSubActive =
                              pathname === "/dashboard/admin/users"
                                ? queryType === "buyers" || !queryType
                                : pathname.includes("/buyers/");
                          } else if (sub.path.includes("sellers")) {
                            isSubActive =
                              pathname === "/dashboard/admin/users"
                                ? queryType === "sellers"
                                : pathname.includes("/sellers/");
                          }
                        } else if (
                          pathname.startsWith("/dashboard/admin/orders")
                        ) {
                          if (sub.path.includes("all-orders")) {
                            isSubActive =
                              !pathname.startsWith(
                                "/dashboard/admin/orders/refund-dispute"
                              ) &&
                              (pathname === "/dashboard/admin/orders"
                                ? queryType === "all-orders" || !queryType
                                : !pathname.includes("refund-dispute"));
                          } else if (sub.path.includes("refund-dispute")) {
                            isSubActive =
                              pathname.startsWith(
                                "/dashboard/admin/orders/refund-dispute"
                              ) || queryType === "refund-dispute";
                          }
                        } else if (
                          pathname.startsWith("/dashboard/admin/products") ||
                          pathname.startsWith("/dashboard/admin/categories")
                        ) {
                          if (sub.path.includes("listings")) {
                            isSubActive =
                              pathname.startsWith(
                                "/dashboard/admin/products/listings",
                              ) ||
                              (pathname === "/dashboard/admin/products" &&
                                (queryType === "listings" || !queryType));
                          } else if (sub.path.includes("categories")) {
                            isSubActive = pathname.startsWith(
                              "/dashboard/admin/categories",
                            );
                          }
                        } else if (pathname.startsWith("/dashboard/admin/finances")) {
                          // "Overview" is the section root, so it must match exactly
                          // or it would stay lit on every other Finances page.
                          isSubActive =
                            sub.path === "/dashboard/admin/finances"
                              ? pathname === sub.path
                              : pathname.startsWith(sub.path);
                        } else if (pathname.startsWith("/dashboard/admin/staff")) {
                          if (sub.path.includes("roles-permissions")) {
                            isSubActive = pathname.startsWith(
                              "/dashboard/admin/staff/roles-permissions",
                            );
                          } else {
                            isSubActive = !pathname.startsWith(
                              "/dashboard/admin/staff/roles-permissions",
                            );
                          }
                        } else if (pathname.startsWith("/dashboard/admin/reports")) {
                          // Each of the 11 report sections is its own route
                          // (separate pages, not one page's query-string tab).
                          isSubActive = pathname.startsWith(sub.path);
                        } else if (pathname.startsWith("/dashboard/admin/waitlist")) {
                          isSubActive = pathname.startsWith(sub.path);
                        }
                        const subIcon = isSubActive
                          ? sub.activeIcon ?? sub.icon
                          : sub.icon ?? sub.activeIcon;

                        return (
                          <Link
                            key={sub.name}
                            href={sub.path}
                            className={`group w-full flex items-center text-nowrap gap-2 px-3 py-3.5 rounded-c24 text-sm font-MontserratSemiBold transition-all ${
                              isSubActive
                                ? "text-white bg-[#6A0DAD] font-MontserratBold shadow-md shadow-[#6A0DAD]/15"
                                : "text-000000/68 bg-ffffff hover:bg-[#6A0DAD]/12 hover:text-white"
                            }`}
                          >
                            {subIcon && (
                              <div className="h-6 w-6 flex-shrink-0 flex justify-center items-center">
                                {renderSidebarIcon(
                                  subIcon,
                                  sub.name,
                                  isSubActive
                                    ? "w-4.5 h-4.5 flex-shrink-0 brightness-0 invert"
                                    : "w-4.5 h-4.5 flex-shrink-0 group-hover:brightness-0 group-hover:invert",
                                )}
                              </div>
                            )}

                            <span>{sub.name}</span>
                          </Link>
                        );
                      })}
                    </div>
                  )}
                </div>
              ) : (
                <Link
                  href={item.path}
                  className={`group flex items-center justify-between px-6 py-3.5 rounded-c24 text-nowrap transition-all text-sm font-MontserratSemiBold ${
                    active
                      ? "bg-[#6A0DAD] text-white shadow-md shadow-[#6A0DAD]/15"
                      : "text-gray-600 bg-ffffff hover:bg-[#6A0DAD] hover:text-white"
                  }`}
                >
                  <div className="flex items-center gap-3.5">
                    {sidebarIcon && (
                      <div className="w-6 h-6 flex-shrink-0">
                        {renderSidebarIcon(
                          sidebarIcon,
                          `${item.name} Icon`,
                          active
                            ? "w-4.5 h-4.5 text-white brightness-0 invert"
                            : "w-4.5 h-4.5 text-gray-400 group-hover:brightness-0 group-hover:invert",
                        )}
                      </div>
                    )}

                    <span>{item.name}</span>
                  </div>
                </Link>
              )}
            </div>
          );
        })}
      </nav>
    </div>
  );

  return (
    <div
      className="min-h-screen flex  w-full px-6 pb-[35.19px] "
      style={{
        background:
          "linear-gradient(0deg, rgba(255, 255, 255, 0.92) 0%, rgba(255, 255, 255, 0.92) 100%), linear-gradient(0deg, #947FFF 0%, #947FFF 100%)",
      }}
    >
      <header
        className="fixed top-0 left-0 right-0 w-full h-16 md:h-26 flex items-center justify-between px-4 md:px-8 z-20"
        style={{
          background:
            "linear-gradient(0deg, rgba(255, 255, 255, 0.92) 0%, rgba(255, 255, 255, 0.92) 100%), linear-gradient(0deg, #947FFF 0%, #947FFF 100%)",
        }}
      >
        <div className="hidden lg:flex h-16 md:h-20 items-center px-8">
          <Link href="/dashboard/admin" className="flex items-center gap-3">
            <Image
              src={LogoPurple}
              alt="Logo"
              width={32}
              height={26}
              className="object-contain"
            />
            <span className="text-c18 font-MontserratBold text-6a0dad">
              MARTAF
            </span>
          </Link>
        </div>
        <div className=" lg:hidden flex items-center gap-4 flex-1">
          {/* Mobile Hamburger menu */}
          <button
            onClick={() => setMobileSidebarOpen(true)}
            className="lg:hidden p-2 hover:bg-gray-100 rounded-lg transition-colors"
          >
            <Menu className="w-6 h-6 text-gray-700" />
          </button>

          {/* Desktop Brand Label in Mobile header */}
          <span className="lg:hidden text-lg font-MontserratBold text-[#6A0DAD] tracking-wider">
            MARTAF
          </span>

          {/* Central Search Bar exactly matching second image */}
        </div>
        <div className="hidden md:block w-full max-w-116">
          <SearchInput placeholder="Search for products" className="h-12" />
        </div>

        {/* Right Header Actions exactly matching Image 2 */}
        <div className="flex items-center gap-3 text-gray-600">
          {/* Notifications Bell */}
          <div className="relative">
            <button
              onClick={handleNotifOpen}
              className="relative bg-ffffff rounded-full transition-colors h-12 w-12 flex items-center justify-center hover:bg-gray-50"
            >
              <Image
                src={DefaultNofication}
                alt="Notification"
                width={18}
                height={19.5}
              />
              {unreadCount > 0 && (
                <span className="absolute -top-2 right-0 w-5 h-5 bg-ca0202 text-white rounded-full flex items-center justify-center text-c10 font-MontserratSemiBold">
                  {unreadCount > 99 ? "99+" : unreadCount}
                </span>
              )}
            </button>

            <NotificationTray
              isOpen={notifOpen}
              notifications={notifications}
              onClose={() => setNotifOpen(false)}
              onNotificationClick={handleNotifItemClick}
              onMarkAllRead={() => markAllAdminNotificationsRead()}
              onClearAll={() => setClearNotifsModalOpen(true)}
            />
          </div>

          {/* User Profile Outline Dropdown */}
          <div className="relative">
            <button
              onClick={() => setUserOpen((prev) => !prev)}
              className="flex items-center gap-1 cursor-pointer hover:bg-gray-50 p-1 rounded-lg transition-colors"
            >
              <div className="relative bg-ffffff rounded-full transition-colors h-12 w-12 flex items-center justify-center hover:bg-gray-50">
                <Image
                  src={UserIcon}
                  alt="User"
                  width={18}
                  height={19.5}
                />
              </div>
              <ChevronDown
                className={`w-4 h-4 text-000000 transition-transform duration-200 ${
                  userOpen ? "rotate-180" : "rotate-0"
                }`}
              />
            </button>

            <AnimatePresence>
              {userOpen && (
                <motion.div
                  initial={{ opacity: 0, y: -10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -10 }}
                  transition={{ duration: 0.2 }}
                  className="absolute right-0 top-14 w-40 py-3 font-normal text-sm rounded-lg z-50 shadow-lg bg-white border border-gray-100"
                >
                  <ul className="text-gray-700 flex flex-col gap-1">
                    <li>
                      <button
                        onClick={() => {
                          setUserOpen(false);
                          setLogoutModalOpen(true);
                        }}
                        className="flex items-center gap-2.5 text-gray-500 hover:text-red-500 hover:bg-red-50 px-4 py-2 w-full text-left transition-colors rounded-md"
                      >
                        <LogOut className="w-4 h-4" />
                        Log out
                      </button>
                    </li>
                  </ul>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </div>
      </header>
      {/* Desktop Sidebar */}

      {/* Main Container */}
      <div className="flex-1 flex mt-28 gap-8 min-w-0">
        {/* Top Header */}
        <aside
          className="hidden lg:flex w-64 sticky top-30 border-r-[0.5px] border-6a0dad/44 self-start h-[calc(100vh-120px)] flex-shrink-0 flex-col"
          style={{ width: "16rem" }}
        >
          {/* Brand / Logo exactly aligned with sidebar */}

          {sidebarContent}
        </aside>

        {/* Page Content View */}
        <main className="flex-1 min-w-0 w-full mx-auto">
          {(() => {
            const needed = requiredCategory(pathname);
            const isSettings = pathname.startsWith("/dashboard/admin/settings");
            if (!needed && !isSettings) return children;
            // Wait for the permission matrix before rendering protected routes, then show an explicit no-access state when denied.
            if (!accessLoaded) {
              return (
                <div className="flex justify-center py-24">
                  <LoadingSpinner size={32} color="border-ff715b" />
                </div>
              );
            }
            // Platform settings is superuser-only.
            if (isSettings) {
              return isSuperUser ? children : <NoAccess />;
            }
            if (!needed) return children;
            if (pathname.startsWith("/dashboard/admin/waitlist")) {
              return isFullAccess ? children : <NoAccess />;
            }
            return can(needed) ? children : <NoAccess />;
          })()}
        </main>
      </div>

      {/* Mobile Drawer Backdrop */}
      {mobileSidebarOpen && (
        <div
          onClick={() => setMobileSidebarOpen(false)}
          className="lg:hidden fixed inset-0 bg-black/40 backdrop-blur-sm z-40"
        />
      )}

      {/* Mobile Drawer Sidebar */}
      <aside
        className={`
          lg:hidden fixed inset-y-0 left-0 w-64 bg-white z-50 transform transition-transform duration-300 ease-in-out
          ${mobileSidebarOpen ? "translate-x-0" : "-translate-x-full"}
        `}
        style={{ width: "16rem" }}
      >
        {/* Close Button Inside Mobile Drawer */}
        <button
          onClick={() => setMobileSidebarOpen(false)}
          className="absolute top-4 right-4 p-1 hover:bg-gray-50 rounded-full text-gray-400"
        >
          <X className="w-5 h-5" />
        </button>
        <div className="h-16 flex items-center px-6 border-b border-[#eef0f3]">
          <Link href="/dashboard/admin" className="flex items-center gap-3">
            <Image
              src={LogoPurple}
              alt="Logo"
              width={32}
              height={26}
              className="object-contain"
            />
            <span className="text-xl font-MontserratBold text-[#6A0DAD] tracking-wider">
              MARTAF
            </span>
          </Link>
        </div>
        {sidebarContent}
      </aside>

      {/* Logout Confirmation Modal */}
      <LogoutConfirmModal
        isOpen={logoutModalOpen}
        onConfirm={() => { setLogoutModalOpen(false); logout(); }}
        onCancel={() => setLogoutModalOpen(false)}
      />

      {/* Clear All Notifications Confirmation Modal */}
      <ConfirmModal
        isOpen={clearNotifsModalOpen}
        onClose={() => setClearNotifsModalOpen(false)}
        title="Clear all notifications?"
        description="All your notifications will be permanently removed. This can't be undone."
        onYes={handleClearAllConfirm}
        onNo={() => setClearNotifsModalOpen(false)}
        yesText="Clear all"
        noText="Cancel"
        loading={clearingNotifs}
      />
    </div>
  );
}
