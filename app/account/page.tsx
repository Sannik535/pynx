import CustomerAuthForm from "@/components/account/CustomerAuthForm";
import CustomerDashboard from "@/components/account/CustomerDashboard";
import { currentCustomer } from "@/lib/customer-session";
import { prisma } from "@/lib/prisma";
export default async function AccountPage() {
  const customer = await currentCustomer();
  if (!customer) return <CustomerAuthForm />;
  const orders = await prisma.order.findMany({ where: { customerId: customer.id }, orderBy: { createdAt: "desc" }, include: { items: true } });
  const serializableOrders = orders.map(order => ({ ...order, createdAt: order.createdAt.toISOString(), total: order.total.toString(), items: order.items.map(item => ({ ...item, unitPrice: item.unitPrice.toString(), lineTotal: item.lineTotal.toString() })) }));
  return <CustomerDashboard customer={customer} orders={serializableOrders} />;
}
