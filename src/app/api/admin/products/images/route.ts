import { handleAdminImageUpload } from "@/lib/cloudinary-upload";

export async function POST(request: Request) {
  return handleAdminImageUpload(request, {
    folder: "kemcare/products",
    label: "Product",
  });
}
