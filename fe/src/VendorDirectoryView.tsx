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
  Input,
  Modal,
  ModalContent,
  ModalHeader,
  ModalBody,
  ModalFooter,
  useDisclosure,
  Divider,
  Avatar,
  Pagination,
  Spinner,
} from "@heroui/react";
import {
  Search,
  Building2,
  RefreshCcw,
  AlertTriangle,
  ShieldCheck,
  Users,
} from "lucide-react";
import { useQuery } from "@tanstack/react-query";
import axios from "axios";

const API_BASE = "http://localhost:8000";

interface Owner {
  id: string;
  first_name: string;
  last_name: string;
  dob: string;
  ownership_percentage: number;
}

interface Vendor {
  id: string;
  company_name: string;
  tax_id: string;
  npi: string | null;
  uei: string | null;
  contact_email: string;
  compliance_status: "Compliant" | "Flagged";
  last_screened_at: string | null;
  owners: Owner[];
}

function VendorDirectoryView() {
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedVendorId, setSelectedVendorId] = useState<string | null>(null);
  const [page, setPage] = useState(1);
  const { isOpen, onOpen, onOpenChange } = useDisclosure();

  // Fetch data with page parameter
  const { data: vendors = [], isLoading, isPlaceholderData } = useQuery<Vendor[]>({
    queryKey: ["vendors", page, searchTerm],
    queryFn: async () => {
      const res = await axios.get(`${API_BASE}/api/vendor/all`, {
        params: {
          page: page,
          search: searchTerm,
        },
      });
      return res.data; // Backend returns a plain array []
    },
    placeholderData: (previousData) => previousData,
  });

  // Fetch screening details for the modal
  const { data: screeningData, isLoading: isLoadingScreening } = useQuery({
    queryKey: ["vendor-screening", selectedVendorId],
    queryFn: async () => {
      if (!selectedVendorId) return null;
      const res = await axios.get(`${API_BASE}/api/exclusions/${selectedVendorId}/screen`);
      return res.data;
    },
    enabled: !!selectedVendorId && isOpen,
  });

  const handleSelectionChange = (keys: any) => {
    const selectedKey = Array.from(keys)[0] as string;
    if (selectedKey) {
      setSelectedVendorId(selectedKey);
      onOpen();
    }
  };

  const formatDate = (dateString: string | null) => {
    if (!dateString) return "—";
    return new Date(dateString).toLocaleString(undefined, {
      dateStyle: "medium",
      timeStyle: "short",
    });
  };

  return (
    <div className="max-w-6xl mx-auto py-8 px-4 animate-in fade-in duration-500">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-slate-900">Vendor Directory</h1>
        <p className="text-slate-500">Manage entity compliance and database screening.</p>
      </div>

      <Card className="p-4 mb-6 shadow-sm border-1 border-slate-200">
        <Input
          isClearable
          placeholder="Search vendors..."
          startContent={<Search size={18} className="text-slate-400" />}
          value={searchTerm}
          onValueChange={(val) => {
            setSearchTerm(val);
            setPage(1); 
          }}
        />
      </Card>

      <Card className="shadow-lg border-none overflow-hidden">
        <Table 
          aria-label="Vendors Table"
          selectionMode="single"
          onSelectionChange={handleSelectionChange}
          classNames={{
            th: "bg-slate-100 text-slate-700 font-bold h-12",
            td: "py-4",
            base: isPlaceholderData ? "opacity-50 transition-opacity" : "" 
          }}
          bottomContent={
            // Since backend doesn't provide totalPages, we show pagination 
            // if we have data or if we aren't on page 1.
            (vendors.length > 0 || page > 1) && (
              <div className="flex w-full justify-center py-4 border-t border-slate-100">
                <Pagination
                  isCompact
                  showControls
                  showShadow
                  color="primary"
                  page={page}
                  // Temporary fix: if backend doesn't send total, 
                  // we assume a high number or just page + 1
                  total={vendors.length < 10 ? page : page + 1} 
                  onChange={(p) => setPage(p)}
                />
              </div>
            )
          }
        >
          <TableHeader>
            <TableColumn>COMPANY</TableColumn>
            <TableColumn>IDENTIFIERS</TableColumn>
            <TableColumn>COMPLIANCE</TableColumn>
            <TableColumn>LAST SCREENED</TableColumn>
          </TableHeader>
          <TableBody 
            items={vendors} 
            isLoading={isLoading}
            loadingContent={<Spinner label="Loading page..." />}
            emptyContent={!isLoading && "No vendors found."}
          >
            {(v: Vendor) => (
              <TableRow key={v.id} className="cursor-pointer hover:bg-blue-50/50 transition-colors">
                <TableCell className="font-semibold text-slate-900">{v.company_name}</TableCell>
                <TableCell>
                   <div className="flex gap-2">
                     <code className="text-[10px] bg-slate-100 px-1 rounded">EIN: {v.tax_id}</code>
                     {v.npi && <code className="text-[10px] bg-blue-100 text-blue-700 px-1 rounded">NPI: {v.npi}</code>}
                   </div>
                </TableCell>
                <TableCell>
                  <Chip color={v.compliance_status === "Compliant" ? "success" : "danger"} variant="flat" size="sm">
                    {v.compliance_status}
                  </Chip>
                </TableCell>
                <TableCell className="text-slate-500 text-xs">
                  {v.last_screened_at ? formatDate(v.last_screened_at) : "Pending"}
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      </Card>

      <Modal 
        isOpen={isOpen} 
        onOpenChange={onOpenChange}
        placement="center"
        backdrop="blur"
        size="2xl"
        scrollBehavior="inside"
        classNames={{
          base: "max-h-[85vh] my-auto", 
          header: "border-b border-slate-100 py-5",
          footer: "border-t border-slate-100 bg-slate-50",
        }}
      >
        <ModalContent>
          {(onClose) => (
            <>
              <ModalHeader className="flex gap-4 items-center">
                <div className="w-10 h-10 rounded-xl bg-blue-600 flex items-center justify-center text-white shadow-lg shadow-blue-200">
                  <Building2 size={20} />
                </div>
                <div>
                  <h3 className="text-xl font-bold text-slate-900 leading-tight">
                    {isLoadingScreening ? "Scanning Records..." : screeningData?.vendor?.company_name || "Vendor Details"}
                  </h3>
                  <p className="text-[11px] text-slate-400 font-mono">ID: {selectedVendorId}</p>
                </div>
              </ModalHeader>

              <ModalBody className="py-6 px-8">
                {isLoadingScreening ? (
                  <div className="flex flex-col items-center justify-center py-20 gap-4">
                    <RefreshCcw className="animate-spin text-blue-600" size={40} />
                    <p className="text-sm font-bold text-slate-500">Cross-referencing databases...</p>
                  </div>
                ) : screeningData ? (
                  <div className="space-y-6">
                    <div className={`p-4 rounded-2xl border flex items-center justify-between ${
                      screeningData.status === "Compliant" ? "bg-emerald-50 text-emerald-800 border-emerald-100" : "bg-rose-50 text-rose-800 border-rose-100"
                    }`}>
                      <div className="flex items-center gap-3">
                        {screeningData.status === "Compliant" ? <ShieldCheck /> : <AlertTriangle />}
                        <span className="font-bold">System Status: {screeningData.status}</span>
                      </div>
                    </div>

                    <div className="grid grid-cols-3 gap-4">
                      <div className="p-4 bg-slate-50 rounded-2xl border border-slate-100">
                        <label className="text-[10px] font-bold text-slate-400 uppercase block mb-1">Tax ID</label>
                        <p className="font-mono text-sm font-bold text-slate-700">{screeningData.vendor.tax_id}</p>
                      </div>
                      <div className="p-4 bg-slate-50 rounded-2xl border border-slate-100">
                        <label className="text-[10px] font-bold text-slate-400 uppercase block mb-1">NPI</label>
                        <p className="font-mono text-sm font-bold text-slate-700">{screeningData.vendor.npi || "N/A"}</p>
                      </div>
                      <div className="p-4 bg-slate-50 rounded-2xl border border-slate-100">
                        <label className="text-[10px] font-bold text-slate-400 uppercase block mb-1">UEI</label>
                        <p className="font-mono text-sm font-bold text-slate-700">{screeningData.vendor.uei || "N/A"}</p>
                      </div>
                    </div>

                    <Divider />

                    <div>
                      <h4 className="flex items-center gap-2 font-bold text-slate-800 mb-4 text-sm">
                        <Users size={16} className="text-slate-400" />
                        Beneficial Owners ({screeningData.vendor.owners?.length || 0})
                      </h4>
                      <div className="space-y-2">
                        {screeningData.vendor.owners?.map((owner: any) => (
                          <div key={owner.id} className="flex items-center justify-between p-3.5 bg-white border border-slate-200 rounded-2xl">
                            <div className="flex items-center gap-3">
                              <Avatar name={`${owner.first_name[0]}${owner.last_name[0]}`} className="bg-slate-100 font-bold" size="sm" />
                              <div>
                                <p className="text-sm font-bold text-slate-700">{owner.first_name} {owner.last_name}</p>
                                <p className="text-[10px] text-slate-400 uppercase font-bold tracking-tighter">DOB: {owner.dob}</p>
                              </div>
                            </div>
                            <p className="text-sm font-black text-slate-900">{owner.ownership_percentage}%</p>
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>
                ) : null}
              </ModalBody>

              <ModalFooter>
                <Button variant="light" onPress={onClose}>Dismiss</Button>
                <Button color="primary" className="font-bold shadow-lg shadow-blue-500/25">Export Report</Button>
              </ModalFooter>
            </>
          )}
        </ModalContent>
      </Modal>
    </div>
  );
}

export default VendorDirectoryView;