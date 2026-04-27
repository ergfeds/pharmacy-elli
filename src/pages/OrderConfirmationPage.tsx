import { Link, useParams } from "react-router-dom";
import { motion } from "framer-motion";
import { useQuery } from "convex/react";
import { Check, Clock, Phone, ArrowRight } from "lucide-react";
import { api } from "../../convex/_generated/api";
import { formatPrice } from "@/lib/utils";
import PageHero from "@/components/layout/PageHero";

export default function OrderConfirmationPage() {
  const { orderNumber } = useParams<{ orderNumber: string }>();
  const order = useQuery(api.orders.getByNumber, orderNumber ? { orderNumber } : "skip");

  if (order === undefined) return <div className="min-h-screen grid place-items-center">Loading…</div>;
  if (order === null) return <div className="min-h-screen grid place-items-center">Order not found.</div>;

  const awaiting = order.status === "awaiting_review";

  return (
    <div className="min-h-screen bg-ink-50">
      <PageHero
        eyebrow="Order placed"
        title={awaiting ? "Thanks — we'll review your order." : "Thanks — your order is in."}
        subtitle={`Order ${order.orderNumber} for ${order.fullName}. We'll be in touch shortly with next steps.`}
      />
      <div className="container-narrow py-12 md:py-16 text-center">
        <motion.div
          initial={{ scale: 0, rotate: -90 }}
          animate={{ scale: 1, rotate: 0 }}
          transition={{ type: "spring", stiffness: 220, damping: 18, delay: 0.1 }}
          className="mx-auto h-20 w-20 rounded-full grid place-items-center bg-brand-red animate-pulse-ring"
        >
          <Check size={36} className="text-ink-900" />
        </motion.div>

        <div className="card mt-10 p-6 text-left">
          <div className="flex items-baseline justify-between">
            <div>
              <div className="text-xs uppercase tracking-wider text-ink-500">Status</div>
              <div className="mt-1 font-display text-2xl font-semibold text-ink-900 capitalize">
                {order.status.replace(/_/g, " ")}
              </div>
            </div>
            <div className="text-right">
              <div className="text-xs uppercase tracking-wider text-ink-500">Total</div>
              <div className="mt-1 font-display text-2xl font-semibold text-ink-900">{formatPrice(order.totalAmount)}</div>
            </div>
          </div>

          <div className="mt-6 rounded-2xl bg-ink-50 p-5 flex gap-3">
            <Clock className="text-ink-400 shrink-0 mt-0.5" />
            <div className="text-sm text-ink-700">
              {awaiting ? (
                <>
                  Your order requires pharmacist review. We'll contact you by phone within
                  <strong> 24 hours</strong> to discuss next steps and payment.
                </>
              ) : (
                <>
                  Your order is <strong>pending payment</strong>. Our team will contact you shortly
                  with payment instructions.
                </>
              )}
            </div>
          </div>

          <div className="mt-5 flex items-center gap-2 text-ink-700">
            <Phone size={16} className="text-brand-redDeep" />
            <span>We'll call <strong>{order.phone}</strong></span>
          </div>
        </div>

        <Link to="/" className="btn-primary mt-10">
          Back to home <ArrowRight size={16} />
        </Link>
      </div>
    </div>
  );
}
