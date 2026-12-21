import { useState } from "react";
import axios from "axios";
import { API } from "@/common/lib/endpoints";

export type AlertState = {
  severity: "success" | "error";
  message: string;
} | null;

export type SalesFormValues = {
  productId: string;
  saleOrderNumber: string;
  outboundDelivery: string;
  transferOrder: string;
  deliveryDate: string;
  transporterId: string;
  plantCode: string;
  paymentClearance: string | boolean;
  salesZoneId: string;
  packConfigId: string;
  customerId: string;
  customerName: string;
  specialRemarks: string;
  additionalRemarks?: string;
  labelRemarks?: string;
};

const REMARK_FIELDS = [
  "specialRemarks",
  "additionalRemarks",
  "labelRemarks",
] as const;

type OriginalRemarks = Partial<Record<(typeof REMARK_FIELDS)[number], string | null>>;

export const useSalesForm = (onSuccess?: () => void) => {
  const [submitting, setSubmitting] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [alert, setAlert] = useState<AlertState>(null);

  const handleSubmit = async (
    form: SalesFormValues,
    isEdit: boolean,
    id?: number,
    originalRemarks?: OriginalRemarks | null,
  ) => {
    setAlert(null);

    const newErrors: Record<string, string> = {};

    if (!form.saleOrderNumber) {
      newErrors.saleOrderNumber = "Sale Order Number is required";
    } else if (String(form.saleOrderNumber).length < 10) {
      newErrors.saleOrderNumber = "Minimum 10 characters required";
    } else if (!/^\d+$/.test(form.saleOrderNumber)) {
      newErrors.saleOrderNumber = "Sale Order Number must contain only numbers";
    }
    if (!form.outboundDelivery) {
      newErrors.outboundDelivery = "Out Bound Delivery is required";
    } else if (!/^\d+$/.test(form.outboundDelivery)) {
      newErrors.outboundDelivery = "Out Bound Delivery must contain only numbers";
    }
    
    if (!form.deliveryDate) {
      newErrors.deliveryDate = "Delivery Date is required";
    }
    if (
      form.paymentClearance !== "true" &&
      form.paymentClearance !== "false" &&
      form.paymentClearance !== true &&
      form.paymentClearance !== false
    ) {
      newErrors.paymentClearance = "Please select payment clearance";
    }
    if (!form.transporterId) {
      newErrors.transporterId = "Transporter is required";
    }
    
    if (!form.salesZoneId) {
      newErrors.salesZoneId = "Sales Zone is required";
    }

    const hasCustomerId =
      !!form.customerId && String(form.customerId).trim() !== "";
    const hasCustomerNameText =
      !!form.customerName && String(form.customerName).trim() !== "";

    if (!hasCustomerId && !hasCustomerNameText) {
      newErrors.customerId = "Customer is required";
    }

    // Preserve unchanged legacy remarks when editing an existing order.
    for (const field of REMARK_FIELDS) {
      const value = form[field] ?? "";
      if (isEdit && originalRemarks && value === (originalRemarks[field] ?? "")) continue;
      if (value.length > 15) newErrors[field] = "Maximum 15 characters allowed";
    }

    if (Object.keys(newErrors).length > 0) {
      setErrors(newErrors);
      return;
    }

    setSubmitting(true);
    setErrors({});

    try {
      const payload: Record<string, unknown> = {
        ...form,
        productId: form.productId ? Number(form.productId) : undefined,
        transporterId: Number(form.transporterId),
        plantCode: form.plantCode || null,
        transferOrder: form.transferOrder || null,
        salesZoneId: Number(form.salesZoneId),
        packConfigId: form.packConfigId ? Number(form.packConfigId) : null,
        paymentClearance:
          form.paymentClearance === "true" || form.paymentClearance === true,
      };

      // Do not resubmit unchanged over-limit remarks from older orders.
      if (isEdit && originalRemarks) {
        for (const field of REMARK_FIELDS) {
          if ((form[field] ?? "").length > 15 && form[field] === originalRemarks[field]) {
            delete payload[field];
          }
        }
      }

      if (hasCustomerId) {
        payload.customerId = Number(form.customerId);
        delete payload.customerName; 
      } else {
        payload.customerName = String(form.customerName || "").trim();
        delete payload.customerId; 
      }

      const token = localStorage.getItem("token");

      if (isEdit && id) {
        await axios.put(API.SALES.EDIT_ORDER(id), payload, {
          headers: {
            Authorization: `Bearer ${token}`,
            "Content-Type": "application/json",
          },
        });
        setAlert({ severity: "success", message: "Sales entry updated." });
        setTimeout(() => {
          onSuccess?.();
        }, 300);
      } else {
        await axios.post(API.SALES.CREATE_ORDER, payload, {
          headers: {
            Authorization: `Bearer ${token}`,
            "Content-Type": "application/json",
          },
        });
        setAlert({ severity: "success", message: "Sales entry created." });
        setTimeout(() => {
          onSuccess?.(); 
        }, 300);
      }
    } catch (error: unknown) {
      let msg = "Something went wrong.";
      if (axios.isAxiosError(error)) {
        console.log(error.response?.data);
        if (error.response?.data?.errors) {
          setErrors(error.response.data.errors);
        }
        msg = error.response?.data?.message || msg;
      } else if (error instanceof Error) {
        msg = error.message;
      }
      setAlert({ severity: "error", message: msg });
    } finally {
      setSubmitting(false);
    }
  };

  return {
    handleSubmit,
    submitting,
    errors,
    alert,
    clearAlert: () => setAlert(null),
  };
};