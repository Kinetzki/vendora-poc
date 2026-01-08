import React, { useState } from "react";
import {
  Table,
  TableHeader,
  TableColumn,
  TableBody,
  TableRow,
  TableCell,
  Button,
  Chip,
  Card,
  CardBody,
  Select,
  SelectItem,
  Progress,
  Tooltip,
  Avatar,
  Spinner,
} from "@heroui/react";
import {
  LayoutDashboard,
  UserPlus,
  FileText,
  Settings,
  LogOut,
  RefreshCcw,
  ShieldCheck,
  AlertTriangle,
  ArrowUpRight,
  Building2,
  Calendar,
  Search,
} from "lucide-react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import axios from "axios";
import VendorOnboardingView from "./VendorOnboardingView";
import VendorDirectoryView from "./VendorDirectoryView";

const API_BASE = "http://localhost:8000";

export default function ComplianceApp() {
  const [activeTab, setActiveTab] = useState("dashboard");
  const [filter, setFilter] = useState("All");
  const queryClient = useQueryClient();

  const {
    data: vendors,
    isLoading,
    isFetching,
  } = useQuery({
    queryKey: ["vendors", filter],
    queryFn: async () => {
      const res = await axios.get(
        `${API_BASE}/api/vendor/all?page=1&compliance=${filter}`
      );
      return res.data;
    },
    enabled: activeTab === "dashboard",
  });

  const screenAll = useMutation({
    mutationFn: () => axios.get(`${API_BASE}/api/exclusions/screen-all`),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["vendors"] }),
  });

  return (
    <div className="flex h-screen w-full bg-[#FAFBFC] overflow-hidden text-slate-900 font-sans">
      {/* SIDEBAR - Fixed width, high contrast border */}
      <aside className="w-64 bg-white border-r border-slate-200 flex flex-col h-full shrink-0">
        {/* Logo Section */}
        <div className="px-6 py-8 flex items-center gap-3">
          <div className="bg-blue-600 h-9 w-9 flex items-center justify-center rounded-lg shadow-md shadow-blue-500/20 text-white shrink-0">
            <ShieldCheck size={20} strokeWidth={2.5} />
          </div>
          <span className="text-lg font-bold tracking-tight text-slate-800">
            Vendora
          </span>
        </div>

        {/* Navigation Section */}
        <nav className="flex-grow px-3 space-y-1">
          {[
            {
              id: "dashboard",
              label: "Dashboard",
              icon: <LayoutDashboard size={18} />,
            },
            {
              id: "onboarding",
              label: "Onboarding",
              icon: <UserPlus size={18} />,
            },
            {
              id: "directory",
              label: "Vendor Directory",
              icon: <Building2 size={18} />,
            },
            { id: "settings", label: "Settings", icon: <Settings size={18} /> },
          ].map((item) => (
            <button
              key={item.id}
              onClick={() => setActiveTab(item.id)}
              className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-lg transition-all duration-200 group ${
                activeTab === item.id
                  ? "bg-blue-50 text-blue-600 shadow-sm shadow-blue-500/5 font-semibold"
                  : "text-slate-500 hover:bg-slate-100 hover:text-slate-900"
              }`}
            >
              <span
                className={
                  activeTab === item.id
                    ? "text-blue-600"
                    : "text-slate-400 group-hover:text-slate-500"
                }
              >
                {item.icon}
              </span>
              <span className="text-sm">{item.label}</span>
            </button>
          ))}
        </nav>

        {/* FIXED USER BOX */}
        <div className="p-4 border-t border-slate-100 mt-auto">
          <div className="flex items-center gap-2.5 p-2 bg-slate-50/50 border border-slate-100 rounded-xl hover:bg-slate-100 transition-all duration-200">
            {/* Small Avatar Container */}
            <div className="relative flex-shrink-0">
              <Avatar
                src="https://i.pravatar.cc/150?u=a042581f4e29026704d"
                className="w-7 h-7 text-tiny" // Custom small size (28px)
                radius="md"
                isBordered
                color="default"
              />
              {/* Smaller Status Dot */}
              <span className="absolute -bottom-0.5 -right-0.5 block h-2 w-2 rounded-full bg-emerald-500 ring-2 ring-white"></span>
            </div>

            {/* User Info - optimized for small sidebar */}
            <div className="flex flex-col min-w-0 flex-1 ml-0.5">
              <p className="text-[12px] font-bold text-slate-800 truncate leading-tight">
                Alex Rivet
              </p>
              <p className="text-[9px] text-slate-400 truncate font-bold uppercase tracking-tight">
                Admin Mode
              </p>
            </div>

            {/* Logout Icon */}
            <Button
              isIconOnly
              size="sm"
              variant="light"
              className="min-w-8 w-8 h-8 text-slate-400 hover:text-rose-600 hover:bg-rose-50 rounded-lg"
            >
              <LogOut size={14} />
            </Button>
          </div>
        </div>
      </aside>

      {/* MAIN CONTENT - Dynamic padding based on viewport */}
      <main className="flex-grow overflow-y-auto scroll-smooth">
        <div className="p-6 md:p-10 lg:p-12 mx-auto max-w-[1440px]">
          {activeTab === "onboarding" ? (
            <VendorOnboardingView onBack={() => setActiveTab("dashboard")} />
          ) : activeTab === "directory" ? (
            <VendorDirectoryView />
          ) : (
            <div className="space-y-8 animate-in fade-in slide-in-from-top-1 duration-500">
              {/* HEADER - Tightened gap and vertical alignment */}
              <header className="flex flex-col sm:flex-row justify-between items-start sm:items-end gap-6">
                <div className="space-y-2">
                  <div className="flex items-center gap-3">
                    <h1 className="text-3xl font-extrabold tracking-tight text-slate-900">
                      Compliance Dashboard
                    </h1>
                    <Chip
                      size="sm"
                      variant="flat"
                      color="primary"
                      className="font-bold text-[10px] h-5 px-2 bg-blue-100/50 text-blue-700"
                    >
                      LIVE MONITORING
                    </Chip>
                  </div>
                  <p className="text-slate-500 text-[15px] font-medium max-w-lg leading-relaxed">
                    Overview of registered entities and their current exclusion
                    status across OIG, SAM, and Medicheck databases.
                  </p>
                </div>

                <div className="flex items-center gap-3 shrink-0">
                  <Button
                    variant="bordered"
                    className="bg-white border-slate-200 font-bold text-slate-700 h-10 px-4"
                    startContent={
                      <FileText size={18} className="text-slate-400" />
                    }
                  >
                    Export
                  </Button>
                  <Button
                    color="primary"
                    className="font-bold px-5 h-10 shadow-lg shadow-blue-500/20"
                    isLoading={screenAll.isPending}
                    onClick={() => screenAll.mutate()}
                    startContent={
                      !screenAll.isPending && <RefreshCcw size={18} />
                    }
                  >
                    Run Screen
                  </Button>
                </div>
              </header>

              {/* STATS GRID - Controlled card padding */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
                {[
                  {
                    label: "Total Entities",
                    value: vendors?.length || 0,
                    icon: <Building2 className="text-blue-600" />,
                    bg: "bg-blue-50/80",
                  },
                  {
                    label: "Compliant",
                    value:
                      vendors?.filter(
                        (v: any) => v.compliance_status === "Compliant"
                      ).length || 0,
                    icon: <ShieldCheck className="text-emerald-600" />,
                    bg: "bg-emerald-50/80",
                  },
                  {
                    label: "Flagged",
                    value:
                      vendors?.filter(
                        (v: any) => v.compliance_status === "Flagged"
                      ).length || 0,
                    icon: <AlertTriangle className="text-rose-600" />,
                    bg: "bg-rose-50/80",
                  },
                ].map((stat, i) => (
                  <Card
                    key={i}
                    className="border-none shadow-sm ring-1 ring-slate-200/60 rounded-xl hover:shadow-md transition-shadow"
                  >
                    <CardBody className="p-5 flex flex-row items-center gap-4">
                      <div className={`${stat.bg} p-2.5 rounded-lg shrink-0`}>
                        {stat.icon}
                      </div>
                      <div>
                        <p className="text-[11px] font-bold text-slate-400 uppercase tracking-widest">
                          {stat.label}
                        </p>
                        <div className="flex items-baseline gap-2">
                          <p className="text-2xl font-bold text-slate-900 leading-none mt-1">
                            {stat.value}
                          </p>
                          <span className="text-[10px] font-bold text-emerald-600 bg-emerald-100/50 px-1.5 py-0.5 rounded-full">
                            +4%
                          </span>
                        </div>
                      </div>
                    </CardBody>
                  </Card>
                ))}
              </div>

              {/* DATA SECTION - Refined Table Spacing */}
              <div className="space-y-5">
                <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
                  <div className="flex items-center gap-4 w-full sm:w-auto">
                    <Select
                      size="sm"
                      label="Compliance Status"
                      labelPlacement="outside"
                      className="w-56"
                      variant="bordered"
                      disallowEmptySelection
                      selectedKeys={[filter]}
                      onSelectionChange={(keys) => {
                        const selectedValue = Array.from(keys)[0] as string;
                        setFilter(selectedValue);
                      }}
                      // Custom Drop Icon centered vertically
                      selectorIcon={
                        <div className="flex items-center justify-center h-full mr-1">
                          <RefreshCcw
                            size={14}
                            className={
                              isFetching
                                ? "animate-spin text-blue-500"
                                : "text-slate-400"
                            }
                          />
                        </div>
                      }
                      classNames={{
                        trigger:
                          "h-10 bg-white border-slate-200 shadow-sm rounded-xl hover:border-blue-400",
                        popoverContent:
                          "bg-white border border-slate-100 shadow-2xl rounded-2xl p-1",
                        value:
                          "text-sm font-bold text-slate-700 ml-1 flex items-center", // Added flex items-center here
                        label:
                          "text-slate-500 font-bold text-[11px] uppercase tracking-wider mb-1.5",
                      }}
                    >
                      <SelectItem
                        key="All"
                        textValue="All Entities"
                        className="rounded-xl py-2.5"
                      >
                        {/* Use flex items-center and leading-none to snap text to center */}
                        <div className="flex items-center gap-3 h-full">
                          <div className="w-2.5 h-2.5 rounded-full bg-slate-300 shrink-0" />
                          <span className="text-sm font-semibold text-slate-600 leading-none">
                            All Entities
                          </span>
                        </div>
                      </SelectItem>

                      <SelectItem
                        key="Compliant"
                        textValue="Compliant Only"
                        className="rounded-xl py-2.5 group"
                      >
                        <div className="flex items-center gap-3 h-full">
                          <div className="w-2.5 h-2.5 rounded-full bg-emerald-500 shadow-sm shrink-0" />
                          <span className="text-sm font-semibold text-slate-600 group-data-[hover=true]:text-emerald-700 leading-none">
                            Compliant Only
                          </span>
                        </div>
                      </SelectItem>

                      <SelectItem
                        key="Flagged"
                        textValue="Flagged Only"
                        className="rounded-xl py-2.5 group"
                      >
                        <div className="flex items-center gap-3 h-full">
                          <div className="w-2.5 h-2.5 rounded-full bg-rose-500 shadow-sm shrink-0" />
                          <span className="text-sm font-semibold text-slate-600 group-data-[hover=true]:text-rose-700 leading-none">
                            Flagged Only
                          </span>
                        </div>
                      </SelectItem>
                    </Select>

                    {/* Progress indicator removed in favor of the animated SelectorIcon above */}
                  </div>
                  <div className="relative w-full sm:w-72">
                    <Search
                      className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
                      size={16}
                    />
                    <input
                      className="w-full pl-9 pr-4 py-1.5 text-sm bg-white border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500/20"
                      placeholder="Quick search..."
                    />
                  </div>
                </div>

                <Card className="border-none shadow-sm ring-1 ring-slate-200/60 rounded-xl overflow-hidden">
                  <Table aria-label="Vendors" shadow="none" removeWrapper>
                    <TableHeader>
                      <TableColumn className="bg-slate-50 py-3 text-slate-500 font-bold uppercase text-[10px] tracking-wider px-6">
                        Company / Entity
                      </TableColumn>
                      <TableColumn className="bg-slate-50 text-slate-500 font-bold uppercase text-[10px] tracking-wider">
                        Identifiers
                      </TableColumn>
                      <TableColumn className="bg-slate-50 text-slate-500 font-bold uppercase text-[10px] tracking-wider text-center">
                        Status
                      </TableColumn>
                      <TableColumn className="bg-slate-50 text-slate-500 font-bold uppercase text-[10px] tracking-wider">
                        Last Screened
                      </TableColumn>
                    </TableHeader>
                    <TableBody
                      isLoading={isLoading}
                      loadingContent={
                        <RefreshCcw
                          className="animate-spin text-blue-600"
                          size={24}
                        />
                      }
                    >
                      {(vendors || []).map((v: any) => (
                        <TableRow
                          key={v.id}
                          className="border-b border-slate-100 hover:bg-slate-50/50 transition-colors"
                        >
                          <TableCell className="py-4 px-6 font-semibold text-slate-800">
                            {v.company_name}
                          </TableCell>
                          <TableCell>
                            <div className="flex gap-2">
                              <span className="text-[10px] font-mono font-bold bg-slate-100 text-slate-600 px-1.5 py-0.5 rounded">
                                EIN: {v.tax_id}
                              </span>
                              <span className="text-[10px] font-mono font-bold bg-blue-50 text-blue-600 px-1.5 py-0.5 rounded">
                                NPI: {v.npi || "—"}
                              </span>
                            </div>
                          </TableCell>
                          <TableCell className="text-center">
                            <Chip
                              size="sm"
                              color={
                                v.compliance_status === "Compliant"
                                  ? "success"
                                  : "danger"
                              }
                              variant="flat"
                              className="font-bold text-[11px] h-6 px-3"
                            >
                              {v.compliance_status}
                            </Chip>
                          </TableCell>
                          <TableCell className="text-slate-400 text-xs font-medium">
                            {v.last_screened_at
                              ? new Date(v.last_screened_at).toLocaleDateString(
                                  undefined,
                                  { dateStyle: "medium" }
                                )
                              : "Pending"}
                          </TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </Card>
              </div>
            </div>
          )}
        </div>
      </main>
    </div>
  );
}
