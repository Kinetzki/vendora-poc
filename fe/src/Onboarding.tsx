import React from "react";
import { useForm, useFieldArray } from "react-hook-form";
import { 
  Input, Button, Card, CardBody, Divider, 
  Tooltip, Accordion, AccordionItem 
} from "@heroui/react";
import { 
  Plus, Trash2, Save, Building2, 
  Users, ArrowLeft, InfoIcon 
} from "lucide-react";
import axios from "axios";

export default function VendorOnboarding({ onBack }: { onBack: () => void }) {
  // 1. Setup Form with default values based on your Schema
  const { register, control, handleSubmit, formState: { errors, isSubmitting } } = useForm({
    defaultValues: {
      companyName: "",
      taxId: "",
      npi: "",
      uei: "",
      contactEmail: "",
      owners: [{ firstname: "", lastname: "", middlename: "", dob: "", ownershipPercentage: 0 }]
    }
  });

  // 2. Handle Dynamic Owners Array
  const { fields, append, remove } = useFieldArray({
    control,
    name: "owners"
  });

  const onSubmit = async (data: any) => {
    try {
      await axios.post("http://localhost:8000/api/vendor/create", data);
      alert("Vendor Onboarded Successfully");
      onBack(); // Go back to dashboard
    } catch (error) {
      console.error("Submission failed", error);
    }
  };

  return (
    <div className="max-w-[1400px] mx-auto animate-in fade-in slide-in-from-bottom-4 duration-500">
      {/* Top Navigation */}
      <div className="flex items-center gap-4 mb-8">
        <Button isIconOnly variant="flat" onClick={onBack} radius="full">
          <ArrowLeft size={20} />
        </Button>
        <div>
          <h1 className="text-3xl font-bold text-gray-900 tracking-tight">New Vendor Registration</h1>
          <p className="text-gray-500 font-medium">Complete the form below to initiate screening.</p>
        </div>
      </div>

      <form onSubmit={handleSubmit(onSubmit)} className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        
        {/* LEFT COLUMN: COMPANY CORE DATA */}
        <div className="lg:col-span-5 space-y-6">
          <Card className="shadow-sm border-none">
            <CardBody className="p-8 space-y-6">
              <div className="flex items-center gap-2 mb-2 text-blue-600 font-semibold uppercase tracking-wider text-xs">
                <Building2 size={16} />
                <span>Company Information</span>
              </div>
              
              <Input 
                {...register("companyName", { required: true })}
                label="Legal Business Name"
                placeholder="Enter registered entity name"
                variant="bordered"
                labelPlacement="outside"
              />

              <div className="grid grid-cols-2 gap-4">
                <Input 
                  {...register("taxId", { required: true })}
                  label="Tax ID (EIN)"
                  placeholder="XX-XXXXXXX"
                  variant="bordered"
                  labelPlacement="outside"
                />
                <Input 
                  {...register("npi")}
                  label="NPI Number"
                  placeholder="10-digit NPI"
                  variant="bordered"
                  labelPlacement="outside"
                />
              </div>

              <Input 
                {...register("uei")}
                label="UEI (Unique Entity ID)"
                placeholder="SAM.gov identifier"
                variant="bordered"
                labelPlacement="outside"
              />

              <Input 
                {...register("contactEmail", { required: true })}
                type="email"
                label="Primary Contact Email"
                placeholder="compliance@company.com"
                variant="bordered"
                labelPlacement="outside"
              />
            </CardBody>
          </Card>
          
          <div className="bg-blue-50 p-6 rounded-2xl flex gap-4 items-start border border-blue-100">
            <InfoIcon className="text-blue-500 shrink-0" size={20} />
            <p className="text-sm text-blue-800 leading-relaxed">
              Ensure the Business Name exactly matches the IRS records. Discrepancies may cause false-positive flags during OIG screening.
            </p>
          </div>
        </div>

        {/* RIGHT COLUMN: OWNERS LIST */}
        <div className="lg:col-span-7 space-y-6">
          <Card className="shadow-sm border-none">
            <CardBody className="p-8">
              <div className="flex justify-between items-center mb-6">
                <div className="flex items-center gap-2 text-blue-600 font-semibold uppercase tracking-wider text-xs">
                  <Users size={16} />
                  <span>Beneficial Owners</span>
                </div>
                <Button 
                  size="sm" 
                  variant="flat" 
                  color="primary" 
                  startContent={<Plus size={16} />}
                  onClick={() => append({ firstname: "", lastname: "", middlename: "", dob: "", ownershipPercentage: 0 })}
                >
                  Add Owner
                </Button>
              </div>

              <div className="space-y-4">
                {fields.map((field, index) => (
                  <div key={field.id} className="p-6 border border-gray-100 rounded-2xl bg-gray-50/50 space-y-4 relative group">
                    <div className="grid grid-cols-3 gap-4">
                      <Input 
                        {...register(`owners.${index}.firstname` as const)}
                        label="First Name"
                        variant="faded"
                        size="sm"
                      />
                      <Input 
                        {...register(`owners.${index}.middlename` as const)}
                        label="Middle Name"
                        variant="faded"
                        size="sm"
                      />
                      <Input 
                        {...register(`owners.${index}.lastname` as const)}
                        label="Last Name"
                        variant="faded"
                        size="sm"
                      />
                    </div>
                    
                    <div className="grid grid-cols-2 gap-4">
                      <Input 
                        {...register(`owners.${index}.dob` as const)}
                        label="Date of Birth"
                        type="date"
                        variant="faded"
                        size="sm"
                      />
                      <Input 
                        {...register(`owners.${index}.ownershipPercentage` as const)}
                        label="Ownership %"
                        type="number"
                        variant="faded"
                        size="sm"
                        endContent={<div className="text-xs text-gray-400">%</div>}
                      />
                    </div>

                    {fields.length > 1 && (
                      <Button 
                        isIconOnly 
                        size="sm" 
                        color="danger" 
                        variant="light" 
                        className="absolute -top-2 -right-2 bg-white shadow-sm rounded-full opacity-0 group-hover:opacity-100 transition-opacity"
                        onClick={() => remove(index)}
                      >
                        <Trash2 size={14} />
                      </Button>
                    )}
                  </div>
                ))}
              </div>

              <Divider className="my-8" />

              <div className="flex justify-end gap-3">
                <Button variant="light" onClick={onBack} size="lg">Cancel</Button>
                <Button 
                  type="submit" 
                  color="primary" 
                  size="lg" 
                  className="font-bold px-10"
                  isLoading={isSubmitting}
                  startContent={!isSubmitting && <Save size={18} />}
                >
                  Save & Complete Onboarding
                </Button>
              </div>
            </CardBody>
          </Card>
        </div>
      </form>
    </div>
  );
}