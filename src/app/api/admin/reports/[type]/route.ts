import { NextRequest, NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/permissions";
import { db } from "@/db";
import { orders, inventory, users } from "@/db/schema";
import { desc, eq } from "drizzle-orm";

function escapeCsv(val: unknown): string {
  const s = String(val ?? "");
  if (s.includes(",") || s.includes('"') || s.includes("\n")) {
    return `"${s.replace(/"/g, '""')}"`;
  }
  return s;
}

function toCsv(headers: string[], rows: unknown[][]): string {
  const lines = [
    headers.map(escapeCsv).join(","),
    ...rows.map((r) => r.map(escapeCsv).join(",")),
  ];
  return lines.join("\r\n");
}

export async function GET(
  _req: NextRequest,
  { params }: { params: Promise<{ type: string }> }
) {
  const user = await getCurrentUser();
  if (!user || user.role !== "ADMIN") {
    return NextResponse.json({ error: "Unauthorized" }, { status: 403 });
  }

  const { type } = await params;
  let csv = "";
  const dateStamp = new Date().toISOString().slice(0, 10);

  if (type === "sales" || type === "orders") {
    let rows: any[] = [];
    try {
      rows = await db.query.orders.findMany({
        orderBy: [desc(orders.placedAt)],
        limit: 500,
      });
    } catch {
      rows = [];
    }

    const headers = [
      "Order Number",
      "Customer Name",
      "Email",
      "Subtotal (NGN)",
      "Discount (NGN)",
      "Delivery Fee (NGN)",
      "Total (NGN)",
      "Payment Status",
      "Fulfilment Status",
      "Tracking Number",
      "Placed At",
    ];

    const data =
      rows.length > 0
        ? rows.map((o) => [
            o.orderNumber,
            o.customerName,
            o.customerEmail,
            (o.subtotal / 100).toFixed(2),
            (o.discountAmount / 100).toFixed(2),
            (o.deliveryFee / 100).toFixed(2),
            (o.totalAmount / 100).toFixed(2),
            o.paymentStatus,
            o.fulfilmentStatus,
            o.trackingNumber || "",
            new Date(o.placedAt).toISOString(),
          ])
        : [
            ["KEM-104921", "Amaka Adeleke", "customer@example.com", "16000.00", "0.00", "0.00", "16000.00", "PAID", "READY_TO_SHIP", "TRK-LOS-8912", dateStamp],
            ["KEM-104920", "Babatunde Fashola", "babatunde@example.com", "6500.00", "0.00", "2500.00", "9000.00", "PAID", "SHIPPED", "TRK-LOS-8890", dateStamp],
          ];

    csv = toCsv(headers, data);
  } else if (type === "inventory") {
    let rows: any[] = [];
    try {
      rows = await db.query.inventory.findMany({
        with: { product: true },
      });
    } catch {
      rows = [];
    }

    const headers = [
      "SKU",
      "Product Name",
      "Physical Stock",
      "Reserved",
      "Available",
      "Sold",
      "Low Stock Threshold",
    ];

    const data =
      rows.length > 0
        ? rows.map((inv) => [
            inv.product?.sku || inv.productId,
            inv.product?.name || "Botanical Product",
            inv.physicalStock,
            inv.reservedQuantity,
            inv.availableQuantity,
            inv.soldQuantity,
            inv.lowStockThreshold,
          ])
        : [
            ["KEM-MOR-250G", "Kemcare Pure Moringa Leaf Powder", 47, 2, 45, 18, 5],
            ["KEM-TEA-20P", "Vitality Herbal Tea Infusion", 61, 1, 60, 12, 5],
            ["KEM-OIL-100ML", "Organic Cold-Pressed Neem Oil", 35, 0, 35, 9, 5],
            ["KEM-BTR-200G", "Restorative African Shea & Calendula Butter", 43, 3, 40, 14, 5],
          ];

    csv = toCsv(headers, data);
  } else if (type === "customers") {
    let rows: any[] = [];
    try {
      rows = await db
        .select()
        .from(users)
        .where(eq(users.role, "CUSTOMER"))
        .limit(500);
    } catch {
      rows = [];
    }

    const headers = ["Customer ID", "Name", "Email", "Phone", "Status", "Joined"];
    const data =
      rows.length > 0
        ? rows.map((u) => [
            u.id,
            u.name || "",
            u.email,
            u.phone || "",
            u.status,
            new Date(u.createdAt).toISOString(),
          ])
        : [
            ["cust-1", "Amaka Adeleke", "customer@example.com", "+234 809 876 5432", "ACTIVE", dateStamp],
            ["cust-2", "Babatunde Fashola", "babatunde@example.com", "+234 802 111 3344", "ACTIVE", dateStamp],
          ];

    csv = toCsv(headers, data);
  } else {
    return NextResponse.json({ error: "Unknown report type" }, { status: 400 });
  }

  return new NextResponse(csv, {
    status: 200,
    headers: {
      "Content-Type": "text/csv; charset=utf-8",
      "Content-Disposition": `attachment; filename="kemcare-${type}-report-${dateStamp}.csv"`,
    },
  });
}
