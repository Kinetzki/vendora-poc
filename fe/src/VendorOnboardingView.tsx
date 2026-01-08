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
  Divider,
  Tooltip,
  Input,
} from "@heroui/react";
import {
  Search,
  ShieldCheck,
  AlertTriangle,
  RefreshCcw,
  LayoutDashboard,
  UserPlus,
  FileText,
  Settings,
  LogOut,
  ChevronRight,
  Building2,
  Users,
  Save,
  ArrowLeft,
  Trash2,
  InfoIcon,
} from "lucide-react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useForm, useFieldArray } from "react-hook-form";
import axios from "axios";

const API_BASE = "http://localhost:8000";

function VendorOnboardingView({ onBack }: { onBack: () => void }) {
  const {
    register,
    control,
    handleSubmit,
    formState: { isSubmitting },
  } = useForm({
    defaultValues: {
      companyName: "",
      taxId: "",
      npi: "",
      uei: "",
      contactEmail: "",
      owners: [
        {
          firstname: "",
          lastname: "",
          middlename: "",
          dob: "",
          ownershipPercentage: 0,
        },
      ],
    },
  });

  const { fields, append, remove } = useFieldArray({ control, name: "owners" });

  const onSubmit = async (data: any) => {
    try {
      await axios.post(`${API_BASE}/api/vendor/create`, data);
      alert("Vendor Created!");
      onBack();
    } catch (e) {
      alert("Error creating vendor");
    }
  };

  return (
    <div className="max-w-4xl mx-auto py-8 animate-in fade-in duration-500">
      <div className="flex items-center gap-4 mb-10">
        <Button
          isIconOnly
          variant="light"
          onClick={onBack}
          className="text-slate-600 hover:bg-slate-100"
        >
          <ArrowLeft size={20} />
        </Button>
        <div>
          <h1 className="text-4xl font-bold text-slate-900">
            New Vendor Onboarding
          </h1>
          <p className="text-slate-500 text-sm mt-1">
            Complete the form below to register a new vendor
          </p>
        </div>
      </div>

      <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
        {/* Company Information Card */}
        <Card className="border border-slate-200 shadow-sm rounded-xl overflow-hidden">
          <CardBody className="p-8">
            <h2 className="text-lg font-bold text-slate-900 mb-6 flex items-center gap-2">
              <Building2 size={20} className="text-blue-600" />
              Company Information
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="flex flex-col">
                <label className="text-sm font-semibold text-slate-700 mb-2">
                  Company Name
                </label>
                <Input
                  {...register("companyName")}
                  placeholder="Enter company name"
                  variant="bordered"
                  className="border-slate-300"
                  classNames={{
                    input:
                      "bg-white text-slate-900 placeholder:text-slate-400 h-11 px-4 py-2.5",
                    inputWrapper:
                      "border-slate-300 bg-white hover:border-slate-400 focus-within:border-blue-500 focus-within:ring-2 focus-within:ring-blue-500/20",
                  }}
                />
              </div>
              <div className="flex flex-col">
                <label className="text-sm font-semibold text-slate-700 mb-2">
                  Tax ID (EIN)
                </label>
                <Input
                  {...register("taxId")}
                  placeholder="XX-XXXXXXX"
                  variant="bordered"
                  className="border-slate-300"
                  classNames={{
                    input:
                      "bg-white text-slate-900 placeholder:text-slate-400 h-11 px-4 py-2.5",
                    inputWrapper:
                      "border-slate-300 bg-white hover:border-slate-400 focus-within:border-blue-500 focus-within:ring-2 focus-within:ring-blue-500/20",
                  }}
                />
              </div>
              <div className="flex flex-col">
                <label className="text-sm font-semibold text-slate-700 mb-2">
                  NPI (Optional)
                </label>
                <Input
                  {...register("npi")}
                  placeholder="Enter NPI"
                  variant="bordered"
                  className="border-slate-300"
                  classNames={{
                    input:
                      "bg-white text-slate-900 placeholder:text-slate-400 h-11 px-4 py-2.5",
                    inputWrapper:
                      "border-slate-300 bg-white hover:border-slate-400 focus-within:border-blue-500 focus-within:ring-2 focus-within:ring-blue-500/20",
                  }}
                />
              </div>
              <div className="flex flex-col">
                <label className="text-sm font-semibold text-slate-700 mb-2">
                  Contact Email
                </label>
                <Input
                  {...register("contactEmail")}
                  type="email"
                  placeholder="contact@company.com"
                  variant="bordered"
                  className="border-slate-300"
                  classNames={{
                    input:
                      "bg-white text-slate-900 placeholder:text-slate-400 h-11 px-4 py-2.5",
                    inputWrapper:
                      "border-slate-300 bg-white hover:border-slate-400 focus-within:border-blue-500 focus-within:ring-2 focus-within:ring-blue-500/20",
                  }}
                />
              </div>
            </div>
          </CardBody>
        </Card>

        {/* Owners Section */}
        <Card className="border border-slate-200 shadow-sm rounded-xl overflow-hidden">
          <CardBody className="p-8">
            <div className="flex justify-between items-center mb-6">
              <h2 className="text-lg font-bold text-slate-900 flex items-center gap-2">
                <Users size={20} className="text-blue-600" />
                Beneficial Owners
              </h2>
              <Button
                size="sm"
                color="primary"
                className="font-semibold"
                onClick={() =>
                  append({
                    firstname: "",
                    lastname: "",
                    middlename: "",
                    dob: "",
                    ownershipPercentage: 0,
                  })
                }
              >
                + Add Owner
              </Button>
            </div>
            <div className="space-y-4">
              {fields.map((field, index) => (
                <div
                  key={field.id}
                  className="p-5 bg-slate-50 border border-slate-200 rounded-lg hover:bg-slate-100/50 transition-colors"
                >
                  <div className="grid grid-cols-1 md:grid-cols-5 gap-4 items-end">
                    <div className="flex flex-col">
                      <label className="text-xs font-semibold text-slate-600 mb-1.5 uppercase tracking-wide">
                        First Name
                      </label>
                      <Input
                        {...register(`owners.${index}.firstname`)}
                        placeholder="First"
                        size="sm"
                        variant="bordered"
                        classNames={{
                          input:
                            "bg-white text-slate-900 placeholder:text-slate-400 h-10 px-3",
                          inputWrapper:
                            "border-slate-300 bg-white hover:border-slate-400 focus-within:border-blue-500 focus-within:ring-1 focus-within:ring-blue-500/20",
                        }}
                      />
                    </div>
                    <div className="flex flex-col">
                      <label className="text-xs font-semibold text-slate-600 mb-1.5 uppercase tracking-wide">
                        Last Name
                      </label>
                      <Input
                        {...register(`owners.${index}.lastname`)}
                        placeholder="Last"
                        size="sm"
                        variant="bordered"
                        classNames={{
                          input:
                            "bg-white text-slate-900 placeholder:text-slate-400 h-10 px-3",
                          inputWrapper:
                            "border-slate-300 bg-white hover:border-slate-400 focus-within:border-blue-500 focus-within:ring-1 focus-within:ring-blue-500/20",
                        }}
                      />
                    </div>
                    <div className="flex flex-col">
                      <label className="text-xs font-semibold text-slate-600 mb-1.5 uppercase tracking-wide">
                        Date of Birth
                      </label>
                      <Input
                        {...register(`owners.${index}.dob`)}
                        type="date"
                        size="sm"
                        variant="bordered"
                        classNames={{
                          input: "bg-white text-slate-900 h-10 px-3",
                          inputWrapper:
                            "border-slate-300 bg-white hover:border-slate-400 focus-within:border-blue-500 focus-within:ring-1 focus-within:ring-blue-500/20",
                        }}
                      />
                    </div>
                    <div className="flex flex-col">
                      <label className="text-xs font-semibold text-slate-600 mb-1.5 uppercase tracking-wide">
                        Ownership %
                      </label>
                      <Input
                        {...register(`owners.${index}.ownershipPercentage`)}
                        type="number"
                        placeholder="0"
                        min="0"
                        max="100"
                        size="sm"
                        variant="bordered"
                        classNames={{
                          input:
                            "bg-white text-slate-900 placeholder:text-slate-400 h-10 px-3",
                          inputWrapper:
                            "border-slate-300 bg-white hover:border-slate-400 focus-within:border-blue-500 focus-within:ring-1 focus-within:ring-blue-500/20",
                        }}
                      />
                    </div>
                    <Button
                      isIconOnly
                      color="danger"
                      variant="light"
                      size="sm"
                      className="text-slate-400 hover:text-rose-500 hover:bg-rose-50"
                      onClick={() => remove(index)}
                    >
                      <Trash2 size={18} />
                    </Button>
                  </div>
                </div>
              ))}
            </div>
          </CardBody>
        </Card>

        {/* Action Buttons */}
        <div className="flex justify-end gap-4 pt-4">
          <Button
            variant="bordered"
            className="border-slate-300 font-semibold text-slate-700 hover:bg-slate-50"
            onClick={onBack}
          >
            Cancel
          </Button>
          <Button
            type="submit"
            color="primary"
            isLoading={isSubmitting}
            className="font-semibold px-6"
            startContent={!isSubmitting && <Save size={18} />}
          >
            Save Vendor
          </Button>
        </div>
      </form>
    </div>
  );
}

export default VendorOnboardingView;
