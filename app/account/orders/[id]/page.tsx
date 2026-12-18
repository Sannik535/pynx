import { notFound, redirect } from "next/navigation";
import CustomerOrderDetails from "@/components/account/CustomerOrderDetails";
import { currentCustomer } from "@/lib/customer-session";
import { prisma } from "@/lib/prisma";
export default async function CustomerOrderPage({ params }: { params: Promise<{ id: string }> }) {
  const customer = await currentCustomer();
  if (!customer) redirect("/account");
  const { id } = await params;
  const order = await prisma.order.findFirst({ where: { id, customerId: customer.id }, include: { items: true } });
  if (!order) notFound();
  const serializableOrder = { ...order, createdAt: order.createdAt.toISOString(), subtotal: order.subtotal.toString(), shipping: order.shipping.toString(), total: order.total.toString(), items: order.items.map(item => ({ ...item, unitPrice: item.unitPrice.toString(), lineTotal: item.lineTotal.toString() })) };
  return <CustomerOrderDetails order={serializableOrder} />;
}
