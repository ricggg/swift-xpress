// app/tracking-result/page.tsx
"use client";

import { useEffect, useState, Suspense } from "react";
import { useSearchParams, useRouter } from "next/navigation";
import { motion } from "framer-motion";
import {
  Package,
  MapPin,
  User,
  Calendar,
  Weight,
  ArrowLeft,
  AlertCircle,
  CheckCircle2,
  Clock,
  Loader2,
} from "lucide-react";
import TrackingTimeline from "@/components/TrackingTimeline";
import type { Shipment } from "@/lib/shipments";

const statusColors: Record<string, string> = {
  "Order Placed": "bg-blue-100 text-blue-700",
  "Picked Up": "bg-yellow-100 text-yellow-700",
  "In Transit": "bg-orange-100 text-orange-700",
  "Out for Delivery": "bg-purple-100 text-purple-700",
  Delivered: "bg-green-100 text-green-700",
  Exception: "bg-red-100 text-red-700",
};

// ─── Demo shipments (client-side fallback) ────────────────────────────────────
const DEMO_SHIPMENTS: Record<string, Shipment> = {
  "SX-2026-TRK001": {
    trackingNumber: "SX-2026-TRK001",
    senderName: "TechNova Inc.",
    senderAddress: "350 Fifth Ave, New York, NY 10118, USA",
    receiverName: "Marcus Delgado",
    receiverAddress: "82 King's Road, London, SW3 4NX, United Kingdom",
    packageDescription: "Electronics — Laptop & Accessories",
    weight: "4.2 kg",
    estimatedDelivery: "July 18, 2026",
    currentStatus: "In Transit",
    createdAt: "2026-07-12T09:00:00Z",
    events: [
      {
        status: "In Transit",
        location: "Frankfurt Hub, Germany",
        timestamp: "July 15, 2026 — 03:42 AM",
        description:
          "Shipment arrived at Frankfurt international sorting hub. Cleared customs inspection.",
      },
      {
        status: "In Transit",
        location: "JFK International Airport, New York, USA",
        timestamp: "July 13, 2026 — 11:20 PM",
        description:
          "Shipment departed from origin country. Loaded onto international flight SX-471.",
      },
      {
        status: "Picked Up",
        location: "Swift Xpress — Manhattan Service Center, NY",
        timestamp: "July 12, 2026 — 02:15 PM",
        description:
          "Package collected from sender. Weight verified: 4.2 kg. Packaging approved.",
      },
      {
        status: "Order Placed",
        location: "Swift Xpress System",
        timestamp: "July 12, 2026 — 09:00 AM",
        description:
          "Shipment order created. Tracking number SX-2026-TRK001 assigned.",
      },
    ],
  },
  "SX-2026-TRK002": {
    trackingNumber: "SX-2026-TRK002",
    senderName: "Bloom & Co. Retail",
    senderAddress: "12 Warehouse District, Chicago, IL 60607, USA",
    receiverName: "Aisha Okonkwo",
    receiverAddress: "14 Broad Street, Lagos, Lagos State, Nigeria",
    packageDescription: "Apparel & Fashion Accessories",
    weight: "2.8 kg",
    estimatedDelivery: "July 16, 2026",
    currentStatus: "Out for Delivery",
    createdAt: "2026-07-10T08:00:00Z",
    events: [
      {
        status: "Out for Delivery",
        location: "Swift Xpress Delivery Hub — Lagos, Nigeria",
        timestamp: "July 15, 2026 — 08:30 AM",
        description:
          "Package loaded onto delivery vehicle. Driver assigned: Agent ID #SX-NG-042. Expected by 6PM.",
      },
      {
        status: "In Transit",
        location: "Murtala Muhammed Airport, Lagos, Nigeria",
        timestamp: "July 14, 2026 — 06:10 PM",
        description:
          "Shipment cleared Nigerian customs. Released for final-mile delivery.",
      },
      {
        status: "In Transit",
        location: "Addis Ababa Transit Hub, Ethiopia",
        timestamp: "July 13, 2026 — 01:55 AM",
        description:
          "Shipment in transit via connecting route through East Africa hub.",
      },
      {
        status: "In Transit",
        location: "O'Hare International Airport, Chicago, USA",
        timestamp: "July 11, 2026 — 09:40 PM",
        description: "Package departed origin. International flight SX-882.",
      },
      {
        status: "Picked Up",
        location: "Swift Xpress — Chicago Logistics Center",
        timestamp: "July 10, 2026 — 11:00 AM",
        description: "Package collected and processed. Ready for dispatch.",
      },
      {
        status: "Order Placed",
        location: "Swift Xpress System",
        timestamp: "July 10, 2026 — 08:00 AM",
        description: "Order confirmed. Tracking number SX-2026-TRK002 issued.",
      },
    ],
  },
  "SX-2026-TRK003": {
    trackingNumber: "SX-2026-TRK003",
    senderName: "Meridian Medical Supplies",
    senderAddress: "500 Healthcare Ave, Houston, TX 77002, USA",
    receiverName: "Dr. Priya Nair",
    receiverAddress: "22 MG Road, Bengaluru, Karnataka 560001, India",
    packageDescription: "Medical Equipment — Diagnostic Devices",
    weight: "6.5 kg",
    estimatedDelivery: "July 14, 2026",
    currentStatus: "Delivered",
    createdAt: "2026-07-08T07:30:00Z",
    events: [
      {
        status: "Delivered",
        location: "22 MG Road, Bengaluru, India",
        timestamp: "July 14, 2026 — 02:18 PM",
        description:
          "Package successfully delivered. Received by Dr. Priya Nair. Signature confirmed.",
      },
      {
        status: "Out for Delivery",
        location: "Swift Xpress — Bengaluru South Hub",
        timestamp: "July 14, 2026 — 08:45 AM",
        description:
          "Out for delivery. Estimated arrival between 12PM – 4PM local time.",
      },
      {
        status: "In Transit",
        location: "Kempegowda International Airport, Bengaluru",
        timestamp: "July 13, 2026 — 11:30 PM",
        description: "Customs clearance completed. Released to delivery team.",
      },
      {
        status: "In Transit",
        location: "Dubai International Hub, UAE",
        timestamp: "July 12, 2026 — 04:20 AM",
        description: "Layover transit at Dubai hub. Re-manifested for India.",
      },
      {
        status: "In Transit",
        location: "George Bush Intercontinental Airport, Houston, USA",
        timestamp: "July 09, 2026 — 10:55 PM",
        description: "International departure on flight SX-309.",
      },
      {
        status: "Picked Up",
        location: "Swift Xpress — Houston Fulfillment Center",
        timestamp: "July 08, 2026 — 02:00 PM",
        description:
          "Medical equipment packaged and verified. Special handling label applied.",
      },
      {
        status: "Order Placed",
        location: "Swift Xpress System",
        timestamp: "July 08, 2026 — 07:30 AM",
        description: "Order created. Tracking number SX-2026-TRK003 assigned.",
      },
    ],
  },
  "SX-2026-TRK004": {
    trackingNumber: "SX-2026-TRK004",
    senderName: "GreenLeaf Organics Ltd.",
    senderAddress: "78 Farm Road, Portland, OR 97201, USA",
    receiverName: "Carlos Mendes",
    receiverAddress: "Rua Augusta 1200, São Paulo, SP 01310-100, Brazil",
    packageDescription: "Organic Food Products — Perishable",
    weight: "3.1 kg",
    estimatedDelivery: "July 20, 2026",
    currentStatus: "Order Placed",
    createdAt: "2026-07-15T10:00:00Z",
    events: [
      {
        status: "Order Placed",
        location: "Swift Xpress System",
        timestamp: "July 15, 2026 — 10:00 AM",
        description:
          "Shipment order received and confirmed. Pickup scheduled for July 16, 2026 between 9AM–12PM. Tracking number SX-2026-TRK004 issued.",
      },
    ],
  },
};
// ─────────────────────────────────────────────────────────────────────────────

function TrackingResultContent() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const number = searchParams.get("number") ?? "";

  const [shipment, setShipment] = useState<Shipment | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!number) {
      setError("No tracking number provided.");
      setLoading(false);
      return;
    }

    const fetchShipment = async () => {
      // Check demo shipments first
      const upper = number.toUpperCase();
      if (DEMO_SHIPMENTS[upper]) {
        setShipment(DEMO_SHIPMENTS[upper]);
        setLoading(false);
        return;
      }

      // Fall through to real API
      try {
        const res = await fetch(
          `/api/track?number=${encodeURIComponent(number)}`
        );
        const data = await res.json();
        if (!res.ok) {
          setError(data.error || "Shipment not found.");
        } else {
          setShipment(data.shipment);
        }
      } catch {
        setError("Failed to fetch tracking data. Please try again.");
      } finally {
        setLoading(false);
      }
    };

    fetchShipment();
  }, [number]);

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <Loader2
            size={40}
            className="animate-spin text-[#D40511] mx-auto mb-4"
          />
          <p className="text-gray-600 font-semibold">
            Fetching shipment data...
          </p>
        </div>
      </div>
    );
  }

  if (error || !shipment) {
    return (
      <div className="min-h-screen flex items-center justify-center px-4">
        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          className="bg-white rounded-2xl shadow-lg p-10 text-center max-w-md border border-red-100"
        >
          <div className="w-16 h-16 bg-red-100 rounded-full flex items-center justify-center mx-auto mb-4">
            <AlertCircle size={32} className="text-[#D40511]" />
          </div>
          <h2 className="text-xl font-black text-gray-900 mb-2">
            Shipment Not Found
          </h2>
          <p className="text-gray-500 text-sm mb-6">{error}</p>
          <p className="text-xs text-gray-400 mb-6">
            Tracking number searched:{" "}
            <span className="font-mono font-bold text-gray-600">{number}</span>
          </p>
          <p className="text-xs text-gray-400 mb-6">
            Try a demo number:{" "}
            <span className="font-mono font-bold text-[#D40511]">
              SX-2026-TRK001
            </span>
          </p>
          <button
            onClick={() => router.push("/track")}
            className="bg-[#D40511] text-white px-6 py-3 rounded-lg font-bold text-sm hover:bg-[#b8040e] transition-colors"
          >
            Back to Tracking
          </button>
        </motion.div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 py-10 px-4">
      <div className="max-w-4xl mx-auto">
        {/* Back button */}
        <button
          onClick={() => router.push("/track")}
          className="flex items-center gap-2 text-sm text-gray-500 hover:text-[#D40511] mb-6 transition-colors font-semibold"
        >
          <ArrowLeft size={16} />
          Back to tracking
        </button>

        {/* Demo badge */}
        {DEMO_SHIPMENTS[number.toUpperCase()] && (
          <div className="mb-4 flex items-center gap-2 bg-[#FFCC00]/20 border border-[#FFCC00] rounded-lg px-4 py-2 w-fit">
            <span className="text-xs font-bold text-[#1a1a1a]">
              🎯 Demo Shipment — This is sample tracking data for demonstration
              purposes.
            </span>
          </div>
        )}

        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6 mb-5"
        >
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <p className="text-xs text-gray-500 uppercase font-bold tracking-wider mb-1">
                Tracking Number
              </p>
              <p className="font-mono font-black text-xl text-gray-900">
                {shipment.trackingNumber}
              </p>
            </div>
            <span
              className={`inline-flex items-center gap-2 px-4 py-2 rounded-full text-sm font-bold ${
                statusColors[shipment.currentStatus] ??
                "bg-gray-100 text-gray-700"
              }`}
            >
              {shipment.currentStatus === "Delivered" ? (
                <CheckCircle2 size={14} />
              ) : (
                <Clock size={14} />
              )}
              {shipment.currentStatus}
            </span>
          </div>
        </motion.div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
          {/* Shipment details */}
          <motion.div
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.1 }}
            className="lg:col-span-1 space-y-5"
          >
            {/* Sender */}
            <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-5">
              <h3 className="text-xs font-black uppercase tracking-wider text-gray-400 mb-4">
                Sender
              </h3>
              <div className="flex items-start gap-3">
                <div className="w-8 h-8 bg-red-100 rounded-lg flex items-center justify-center shrink-0">
                  <User size={14} className="text-[#D40511]" />
                </div>
                <div>
                  <p className="font-bold text-sm text-gray-900">
                    {shipment.senderName}
                  </p>
                  <p className="text-xs text-gray-500 mt-0.5 flex items-start gap-1">
                    <MapPin size={10} className="mt-0.5 shrink-0" />
                    {shipment.senderAddress}
                  </p>
                </div>
              </div>
            </div>

            {/* Receiver */}
            <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-5">
              <h3 className="text-xs font-black uppercase tracking-wider text-gray-400 mb-4">
                Recipient
              </h3>
              <div className="flex items-start gap-3">
                <div className="w-8 h-8 bg-yellow-100 rounded-lg flex items-center justify-center shrink-0">
                  <User size={14} className="text-yellow-700" />
                </div>
                <div>
                  <p className="font-bold text-sm text-gray-900">
                    {shipment.receiverName}
                  </p>
                  <p className="text-xs text-gray-500 mt-0.5 flex items-start gap-1">
                    <MapPin size={10} className="mt-0.5 shrink-0" />
                    {shipment.receiverAddress}
                  </p>
                </div>
              </div>
            </div>

            {/* Package info */}
            <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-5">
              <h3 className="text-xs font-black uppercase tracking-wider text-gray-400 mb-4">
                Package Info
              </h3>
              <div className="space-y-3">
                <div className="flex items-center gap-2 text-sm">
                  <Package size={14} className="text-gray-400" />
                  <span className="text-gray-600">
                    {shipment.packageDescription}
                  </span>
                </div>
                <div className="flex items-center gap-2 text-sm">
                  <Weight size={14} className="text-gray-400" />
                  <span className="text-gray-600">{shipment.weight}</span>
                </div>
                <div className="flex items-center gap-2 text-sm">
                  <Calendar size={14} className="text-gray-400" />
                  <span className="text-gray-600">
                    Est. Delivery:{" "}
                    <span className="font-bold text-gray-900">
                      {shipment.estimatedDelivery}
                    </span>
                  </span>
                </div>
              </div>
            </div>
          </motion.div>

          {/* Timeline */}
          <motion.div
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.15 }}
            className="lg:col-span-2 bg-white rounded-2xl shadow-sm border border-gray-100 p-6"
          >
            <h3 className="text-xs font-black uppercase tracking-wider text-gray-400 mb-6">
              Tracking History
            </h3>
            <TrackingTimeline
              events={shipment.events}
              currentStatus={shipment.currentStatus}
            />
          </motion.div>
        </div>
      </div>
    </div>
  );
}

export default function TrackingResultPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen flex items-center justify-center">
          <Loader2 size={40} className="animate-spin text-[#D40511]" />
        </div>
      }
    >
      <TrackingResultContent />
    </Suspense>
  );
}