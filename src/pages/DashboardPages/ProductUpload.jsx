import { useEffect, useRef, useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import toast from "react-hot-toast";
import {
  Boxes,
  CalendarDays,
  CheckCircle2,
  ChevronDown,
  Eye,
  Image as ImageIcon,
  Info,
  LoaderCircle,
  Package,
  Star,
  Tag,
  UploadCloud,
  Weight,
  X,
} from "lucide-react";
import envConfig from "../../utils/env.config";

const API_URL = envConfig.BACKEND_URL || import.meta.env.VITE_API_BASE_URL;

const INITIAL_FORM_STATE = {
  productName: "",
  productSKU: "",
  productCategory: "",
  productTags: "",
  productDescription: "",
  productRegularPrice: "",
  productDiscount: "0",
  productStock: "",
  productUnit: "",
  productWeight: "",
  productFeatured: false,
  productStatus: "in-stock",
  productExpiryDate: "",
  productExpirable: false,
};

const ProductUploadPage = () => {
  const queryClient = useQueryClient();
  const [formData, setFormData] = useState(INITIAL_FORM_STATE);
  const [images, setImages] = useState([]);
  const [imageInputKey, setImageInputKey] = useState(0);
  const imageUrlsRef = useRef(new Set());

  const inputClass =
    "w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm text-slate-700 outline-none transition placeholder:text-slate-400 focus:border-emerald-500 focus:ring-2 focus:ring-emerald-100";

  const labelClass = "mb-2 block text-sm font-medium text-slate-700";

  const {
    data: categories = [],
    isLoading: categoriesLoading,
    isError: categoriesError,
  } = useQuery({
    queryKey: ["product-categories"],
    queryFn: async ({ signal }) => {
      const response = await fetch(`${API_URL}/category/categories`, {
        method: "GET",
        credentials: "include",
        signal,
      });

      const result = await response.json().catch(() => ({}));

      if (!response.ok || result?.success === false) {
        throw new Error(result?.message || "Failed to fetch categories");
      }

      const list = Array.isArray(result?.data)
        ? result.data
        : result?.data?.categories || [];

      return list.filter(
        (category) => (category.status || "ACTIVE").toUpperCase() === "ACTIVE"
      );
    },
    staleTime: 60_000,
    retry: 1,
  });

  const revokeAllImages = () => {
    imageUrlsRef.current.forEach((url) => URL.revokeObjectURL(url));
    imageUrlsRef.current.clear();
  };

  const uploadProductMutation = useMutation({
    mutationFn: async (payload) => {
      const response = await fetch(`${API_URL}/product/create`, {
        method: "POST",
        credentials: "include",
        body: payload,
      });

      const result = await response.json().catch(() => ({}));

      if (!response.ok || result?.success === false) {
        throw new Error(result?.message || "Product upload failed");
      }

      return result;
    },
    onSuccess: (data) => {
      toast.success(data?.message || "Product uploaded successfully!");
      setFormData(INITIAL_FORM_STATE);
      revokeAllImages();
      setImages([]);
      setImageInputKey((previous) => previous + 1);
      queryClient.invalidateQueries({ queryKey: ["all-products"] });
    },
    onError: (error) => {
      toast.error(error?.message || "Product upload failed");
      console.error("Product upload error:", error);
    },
  });

  useEffect(() => {
    return () => {
      revokeAllImages();
    };
  }, []);

  const updateField = (event) => {
    const { name, value, type, checked } = event.target;

    setFormData((previous) => ({
      ...previous,
      [name]: type === "checkbox" ? checked : value,
    }));
  };

  const handleImageChange = (event) => {
    const selectedFiles = Array.from(event.target.files || []);
    const remainingSlots = 5 - images.length;

    if (remainingSlots <= 0) {
      toast.error("Maximum 5 images allowed");
      event.target.value = "";
      return;
    }

    const validFiles = selectedFiles.filter((file) => {
      const validType = ["image/jpeg", "image/png", "image/webp"].includes(
        file.type
      );

      if (!validType) {
        toast.error(`${file.name}: Only JPG, PNG and WEBP are allowed`);
        return false;
      }

      if (file.size > 5 * 1024 * 1024) {
        toast.error(`${file.name}: Image must be under 5 MB`);
        return false;
      }

      return true;
    });

    const availableFiles = validFiles.slice(0, remainingSlots);

    if (validFiles.length > remainingSlots) {
      toast.error("Only 5 images can be selected");
    }

    const newImages = availableFiles.map((file) => {
      const preview = URL.createObjectURL(file);
      imageUrlsRef.current.add(preview);
      return { file, preview };
    });

    setImages((previous) => [...previous, ...newImages]);
    event.target.value = "";
  };

  const removeImage = (indexToRemove) => {
    const imageToRemove = images[indexToRemove];

    if (imageToRemove) {
      URL.revokeObjectURL(imageToRemove.preview);
      imageUrlsRef.current.delete(imageToRemove.preview);
    }

    setImages((previous) =>
      previous.filter((_, index) => index !== indexToRemove)
    );
    setImageInputKey((previous) => previous + 1);
  };

  const selectedCategory = categories.find(
    (category) => String(category._id || category.id) === formData.productCategory
  );

  const regularPrice = Number(formData.productRegularPrice) || 0;
  const discount = Math.min(
    100,
    Math.max(0, Number(formData.productDiscount) || 0)
  );
  const discountedPrice = regularPrice * (1 - discount / 100);

  const handleSubmit = (event) => {
    event.preventDefault();

    if (uploadProductMutation.isPending) return;

    if (formData.productExpirable && !formData.productExpiryDate) {
      toast.error("Please select an expiry date");
      return;
    }

    if (images.length === 0) {
      toast.error("Please select at least one product image");
      return;
    }

    const payload = new FormData();

    payload.append("productName", formData.productName.trim());
    payload.append("productSKU", formData.productSKU.trim());
    payload.append("productCategory", formData.productCategory);
    payload.append("productDescription", formData.productDescription.trim());
    payload.append("productRegularPrice", formData.productRegularPrice);
    payload.append("productDiscount", formData.productDiscount);
    payload.append("productStock", formData.productStock);
    payload.append("productUnit", formData.productUnit);
    payload.append("productWeight", formData.productWeight);
    payload.append("productStatus", formData.productStatus);
    payload.append("productFeatured", String(formData.productFeatured));
    payload.append("productExpirable", String(formData.productExpirable));
    payload.append("productExpiryDate", formData.productExpiryDate || "");

    formData.productTags
      .split(",")
      .map((tag) => tag.trim())
      .filter(Boolean)
      .forEach((tag) => payload.append("productTags", tag));

    images.forEach((image) => {
      payload.append("productImages", image.file);
    });

    uploadProductMutation.mutate(payload);
  };

  const summaryItems = [
    { label: "Product Name", value: formData.productName || "—", icon: Package },
    { label: "Category", value: selectedCategory?.name || "—", icon: Boxes },
    { label: "Price", value: `৳${discountedPrice.toFixed(2)}`, icon: Tag },
    { label: "Stock", value: formData.productStock || "—", icon: Package },
    { label: "Status", value: formData.productStatus, icon: CheckCircle2 },
    {
      label: "Featured",
      value: formData.productFeatured ? "Yes" : "No",
      icon: Star,
    },
    {
      label: "Expiry Date",
      value: formData.productExpiryDate || "—",
      icon: CalendarDays,
    },
    { label: "Weight", value: formData.productWeight || "—", icon: Weight },
    { label: "Unit", value: formData.productUnit || "—", icon: Boxes },
  ];

  return (
    <div className="mx-auto max-w-[93.75rem] space-y-6 pb-8">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <div className="flex items-center gap-3">
            <div className="flex size-11 items-center justify-center rounded-xl bg-emerald-100 text-emerald-700">
              <UploadCloud size={23} aria-hidden="true" />
            </div>
            <h1 className="text-2xl font-bold tracking-tight text-slate-800 md:text-3xl">
              Product Upload
            </h1>
          </div>
          <p className="mt-3 text-sm text-slate-500">
            Add a new product to your store and manage its details.
          </p>
        </div>

        <div className="flex w-fit items-center gap-2 rounded-xl border border-emerald-100 bg-emerald-50 px-4 py-2.5 text-sm font-medium text-emerald-700">
          <Package size={18} aria-hidden="true" />
          Product Management
        </div>
      </div>

      <div className="flex items-start gap-3 rounded-xl border border-blue-100 bg-blue-50 p-4">
        <Info size={19} className="mt-0.5 shrink-0 text-blue-600" aria-hidden="true" />
        <div>
          <p className="text-sm font-semibold text-blue-900">
            Product information
          </p>
          <p className="mt-1 text-sm leading-6 text-blue-700">
            Provide accurate product details, pricing, stock quantity and clear
            images for your customers.
          </p>
        </div>
      </div>

      {categoriesError && (
        <div
          role="alert"
          className="rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700"
        >
          Failed to load categories. Please refresh the page and try again.
        </div>
      )}

      <form
        onSubmit={handleSubmit}
        className="grid grid-cols-1 items-start gap-6 xl:grid-cols-[minmax(0,1.8fr)_minmax(300px,0.9fr)]"
      >
        <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
          <section className="space-y-5 border-b border-slate-100 p-5 md:p-7">
            <div className="flex items-center gap-3">
              <div className="flex size-10 items-center justify-center rounded-xl bg-emerald-50 text-emerald-700">
                <Package size={20} aria-hidden="true" />
              </div>
              <div>
                <h2 className="font-semibold text-slate-800">
                  Basic Information
                </h2>
                <p className="mt-1 text-xs text-slate-400">
                  Product name, category and description
                </p>
              </div>
            </div>

            <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
              <div>
                <label className={labelClass} htmlFor="productName">
                  Product Name <span className="text-red-500">*</span>
                </label>
                <input
                  id="productName"
                  name="productName"
                  value={formData.productName}
                  onChange={updateField}
                  required
                  placeholder="e.g. Fresh Red Apples"
                  className={inputClass}
                />
              </div>

              <div>
                <label className={labelClass} htmlFor="productSKU">
                  SKU
                </label>
                <input
                  id="productSKU"
                  name="productSKU"
                  value={formData.productSKU}
                  onChange={updateField}
                  placeholder="e.g. FRU-001"
                  className={inputClass}
                />
              </div>

              <div>
                <label className={labelClass} htmlFor="productCategory">
                  Category <span className="text-red-500">*</span>
                </label>
                <div className="relative">
                  <select
                    id="productCategory"
                    name="productCategory"
                    value={formData.productCategory}
                    onChange={updateField}
                    required
                    disabled={categoriesLoading}
                    className={`${inputClass} appearance-none pr-10`}
                  >
                    <option value="" disabled>
                      {categoriesLoading
                        ? "Loading categories..."
                        : "Select a category"}
                    </option>
                    {categories.map((category) => (
                      <option
                        key={category._id || category.id}
                        value={String(category._id || category.id)}
                      >
                        {category.name}
                      </option>
                    ))}
                  </select>
                  <ChevronDown
                    size={17}
                    aria-hidden="true"
                    className="pointer-events-none absolute right-4 top-1/2 -translate-y-1/2 text-slate-400"
                  />
                </div>
              </div>

              <div>
                <label className={labelClass} htmlFor="productTags">
                  Tags
                </label>
                <input
                  id="productTags"
                  name="productTags"
                  value={formData.productTags}
                  onChange={updateField}
                  placeholder="fresh, organic, seasonal"
                  className={inputClass}
                />
              </div>
            </div>

            <div>
              <label className={labelClass} htmlFor="productDescription">
                Product Description <span className="text-red-500">*</span>
              </label>
              <textarea
                id="productDescription"
                name="productDescription"
                value={formData.productDescription}
                onChange={updateField}
                rows={4}
                maxLength={1000}
                required
                placeholder="Describe your product, quality and other important details..."
                className={`${inputClass} resize-y leading-6`}
              />
              <p className="mt-2 text-right text-xs text-slate-400">
                {formData.productDescription.length}/1000 characters
              </p>
            </div>
          </section>

          <section className="space-y-5 border-b border-slate-100 p-5 md:p-7">
            <div className="flex items-center gap-3">
              <div className="flex size-10 items-center justify-center rounded-xl bg-emerald-50 text-emerald-700">
                <Tag size={20} aria-hidden="true" />
              </div>
              <div>
                <h2 className="font-semibold text-slate-800">Pricing & Stock</h2>
                <p className="mt-1 text-xs text-slate-400">
                  Set prices, discount and available quantity
                </p>
              </div>
            </div>

            <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
              <div>
                <label className={labelClass} htmlFor="productRegularPrice">
                  Regular Price <span className="text-red-500">*</span>
                </label>
                <div className="flex overflow-hidden rounded-xl border border-slate-200 focus-within:border-emerald-500">
                  <span className="flex items-center border-r border-slate-200 bg-slate-50 px-3 text-sm text-slate-500">
                    ৳
                  </span>
                  <input
                    id="productRegularPrice"
                    name="productRegularPrice"
                    type="number"
                    min="0"
                    step="0.01"
                    value={formData.productRegularPrice}
                    onChange={updateField}
                    required
                    placeholder="0.00"
                    className="w-full min-w-0 px-3 py-3 text-sm outline-none"
                  />
                </div>
              </div>

              <div>
                <label className={labelClass} htmlFor="productDiscount">
                  Discount %
                </label>
                <div className="flex overflow-hidden rounded-xl border border-slate-200 focus-within:border-emerald-500">
                  <input
                    id="productDiscount"
                    name="productDiscount"
                    type="number"
                    min="0"
                    max="100"
                    value={formData.productDiscount}
                    onChange={updateField}
                    placeholder="e.g. 10"
                    className="w-full min-w-0 px-3 py-3 text-sm outline-none"
                  />
                  <span className="flex items-center border-l border-slate-200 bg-slate-50 px-3 text-sm text-slate-500">
                    %
                  </span>
                </div>
              </div>

              <div>
                <label className={labelClass} htmlFor="productStock">
                  Stock Quantity <span className="text-red-500">*</span>
                </label>
                <input
                  id="productStock"
                  name="productStock"
                  type="number"
                  min="0"
                  step="1"
                  value={formData.productStock}
                  onChange={updateField}
                  required
                  placeholder="Enter quantity"
                  className={inputClass}
                />
              </div>

              <div>
                <label className={labelClass} htmlFor="productUnit">
                  Unit <span className="text-red-500">*</span>
                </label>
                <div className="relative">
                  <select
                    id="productUnit"
                    name="productUnit"
                    value={formData.productUnit}
                    onChange={updateField}
                    required
                    className={`${inputClass} appearance-none pr-10`}
                  >
                    <option value="" disabled>
                      Select unit
                    </option>
                    <option value="Piece">Piece</option>
                    <option value="Kg">Kg</option>
                    <option value="Gram">Gram</option>
                    <option value="Liter">Liter</option>
                    <option value="Pack">Pack</option>
                    <option value="Dozen">Dozen</option>
                  </select>
                  <ChevronDown
                    size={17}
                    aria-hidden="true"
                    className="pointer-events-none absolute right-4 top-1/2 -translate-y-1/2 text-slate-400"
                  />
                </div>
              </div>

              <div>
                <label className={labelClass} htmlFor="productWeight">
                  Weight
                </label>
                <div className="flex overflow-hidden rounded-xl border border-slate-200 focus-within:border-emerald-500">
                  <input
                    id="productWeight"
                    name="productWeight"
                    type="number"
                    min="0"
                    step="0.01"
                    value={formData.productWeight}
                    onChange={updateField}
                    placeholder="e.g. 1"
                    className="w-full min-w-0 px-3 py-3 text-sm outline-none"
                  />
                  <span className="flex items-center border-l border-slate-200 bg-slate-50 px-3 text-sm text-slate-500">
                    kg
                  </span>
                </div>
              </div>

              <div>
                <label className={labelClass} htmlFor="productStatus">
                  Status <span className="text-red-500">*</span>
                </label>
                <div className="relative">
                  <select
                    id="productStatus"
                    name="productStatus"
                    value={formData.productStatus}
                    onChange={updateField}
                    required
                    className={`${inputClass} appearance-none pr-10`}
                  >
                    <option value="in-stock">In Stock</option>
                    <option value="out-of-stock">Out of Stock</option>
                    <option value="upcoming">Upcoming</option>
                    <option value="pre-order">Pre Order</option>
                  </select>
                  <ChevronDown
                    size={17}
                    aria-hidden="true"
                    className="pointer-events-none absolute right-4 top-1/2 -translate-y-1/2 text-slate-400"
                  />
                </div>
              </div>
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <label className="flex cursor-pointer items-center justify-between gap-3 rounded-xl border border-slate-200 p-4">
                <div className="flex items-start gap-3">
                  <Star size={20} className="shrink-0 text-amber-500" aria-hidden="true" />
                  <div>
                    <p className="text-sm font-medium text-slate-700">
                      Featured Product
                    </p>
                    <p className="mt-1 text-xs leading-5 text-slate-400">
                      Show this product on the homepage
                    </p>
                  </div>
                </div>
                <input
                  type="checkbox"
                  name="productFeatured"
                  checked={formData.productFeatured}
                  onChange={updateField}
                  className="size-5 accent-emerald-600"
                />
              </label>

              <label className="flex cursor-pointer items-center justify-between gap-3 rounded-xl border border-slate-200 p-4">
                <div className="flex items-start gap-3">
                  <CalendarDays
                    size={20}
                    className="shrink-0 text-emerald-600"
                    aria-hidden="true"
                  />
                  <div>
                    <p className="text-sm font-medium text-slate-700">
                      Expirable Product
                    </p>
                    <p className="mt-1 text-xs leading-5 text-slate-400">
                      Set expiry date for perishable items
                    </p>
                  </div>
                </div>
                <input
                  type="checkbox"
                  name="productExpirable"
                  checked={formData.productExpirable}
                  onChange={updateField}
                  className="size-5 accent-emerald-600"
                />
              </label>
            </div>

            {formData.productExpirable && (
              <div className="max-w-sm">
                <label className={labelClass} htmlFor="productExpiryDate">
                  Expiry Date <span className="text-red-500">*</span>
                </label>
                <div className="relative">
                  <CalendarDays
                    size={17}
                    aria-hidden="true"
                    className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-slate-400"
                  />
                  <input
                    id="productExpiryDate"
                    name="productExpiryDate"
                    type="date"
                    value={formData.productExpiryDate}
                    onChange={updateField}
                    required={formData.productExpirable}
                    className={`${inputClass} pl-11`}
                  />
                </div>
              </div>
            )}
          </section>

          <section className="p-5 md:p-7">
            <div className="mb-5 flex items-center justify-between gap-3">
              <div className="flex items-center gap-3">
                <div className="flex size-10 items-center justify-center rounded-xl bg-emerald-50 text-emerald-700">
                  <ImageIcon size={20} aria-hidden="true" />
                </div>
                <div>
                  <h2 className="font-semibold text-slate-800">
                    Product Images
                  </h2>
                  <p className="mt-1 text-xs text-slate-400">
                    Upload multiple product images
                  </p>
                </div>
              </div>
              <span className="rounded-full bg-slate-100 px-3 py-1 text-xs font-medium text-slate-500">
                {images.length} / 5
              </span>
            </div>

            <div className="grid grid-cols-1 gap-4 lg:grid-cols-[1fr_1.4fr]">
              <label className="flex min-h-48 cursor-pointer flex-col items-center justify-center rounded-xl border-2 border-dashed border-emerald-200 bg-emerald-50/40 p-5 text-center transition hover:border-emerald-400 hover:bg-emerald-50">
                <div className="mb-3 flex size-12 items-center justify-center rounded-xl bg-emerald-100 text-emerald-700">
                  <UploadCloud size={26} aria-hidden="true" />
                </div>
                <p className="text-sm font-semibold text-slate-700">
                  Select product images
                </p>
                <p className="mt-2 text-xs text-slate-400">Click to browse</p>
                <p className="mt-4 text-[11px] text-slate-400">
                  JPG, PNG, WEBP · Max 5 MB each
                </p>
                <input
                  key={imageInputKey}
                  type="file"
                  accept="image/jpeg,image/png,image/webp"
                  multiple
                  onChange={handleImageChange}
                  disabled={images.length >= 5 || uploadProductMutation.isPending}
                  className="hidden"
                />
              </label>

              <div className="rounded-xl border border-slate-200 p-3">
                <p className="mb-3 text-xs font-medium text-slate-500">
                  Selected Images
                </p>
                <div className="grid grid-cols-3 gap-3 sm:grid-cols-5">
                  {Array.from({ length: 5 }).map((_, index) => {
                    const image = images[index];

                    return (
                      <div
                        key={image?.preview || index}
                        className="relative aspect-square overflow-hidden rounded-lg border border-slate-200 bg-slate-50"
                      >
                        {image ? (
                          <>
                            <img
                              src={image.preview}
                              alt={image.file.name}
                              className="h-full w-full object-cover"
                            />
                            <button
                              type="button"
                              onClick={() => removeImage(index)}
                              disabled={uploadProductMutation.isPending}
                              className="absolute right-1 top-1 flex size-6 cursor-pointer items-center justify-center rounded-full bg-slate-900/75 text-white transition hover:bg-red-600 disabled:opacity-50"
                              aria-label={`Remove ${image.file.name}`}
                            >
                              <X size={14} aria-hidden="true" />
                            </button>
                          </>
                        ) : (
                          <div className="flex h-full items-center justify-center text-slate-300">
                            <ImageIcon size={25} strokeWidth={1.5} aria-hidden="true" />
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
                <p className="mt-3 text-xs text-slate-400">
                  {images.length
                    ? `${images.length} image(s) selected`
                    : "Your product images will appear here."}
                </p>
              </div>
            </div>
          </section>

          <div className="flex flex-col gap-4 border-t border-slate-100 bg-slate-50/70 px-5 py-5 sm:flex-row sm:items-center sm:justify-between md:px-7">
            <p className="text-xs text-slate-500">
              <span className="text-red-500">*</span> Required fields
            </p>

            <button
              type="submit"
              disabled={uploadProductMutation.isPending}
              className="inline-flex cursor-pointer items-center justify-center gap-2 rounded-xl bg-emerald-600 px-6 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-emerald-700 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {uploadProductMutation.isPending ? (
                <LoaderCircle size={18} className="animate-spin" aria-hidden="true" />
              ) : (
                <UploadCloud size={18} aria-hidden="true" />
              )}
              {uploadProductMutation.isPending
                ? "Uploading..."
                : "Upload Product"}
            </button>
          </div>
        </div>

        <aside className="space-y-6 xl:sticky xl:top-6">
          <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
            <div className="flex items-center gap-3 border-b border-slate-100 p-5">
              <div className="flex size-9 items-center justify-center rounded-lg bg-emerald-50 text-emerald-700">
                <Eye size={19} aria-hidden="true" />
              </div>
              <h2 className="font-semibold text-slate-800">Product Preview</h2>
            </div>

            <div className="m-4 overflow-hidden rounded-xl bg-slate-50">
              {images.length > 0 ? (
                <img
                  src={images[0].preview}
                  alt={formData.productName || "Product preview"}
                  className="h-64 w-full object-cover"
                />
              ) : (
                <div className="flex min-h-64 flex-col items-center justify-center p-6 text-center">
                  <div className="mb-4 flex size-20 items-center justify-center rounded-2xl bg-emerald-100/70 text-emerald-600">
                    <ImageIcon size={38} strokeWidth={1.4} aria-hidden="true" />
                  </div>
                  <p className="font-semibold text-slate-700">
                    No image selected
                  </p>
                  <p className="mt-2 text-sm text-slate-400">
                    Your product preview will appear here
                  </p>
                </div>
              )}
            </div>

            <div className="border-t border-slate-100 p-5">
              <p className="text-xs font-medium uppercase tracking-wider text-slate-400">
                Product card preview
              </p>
              <div className="mt-4 flex items-start justify-between gap-3">
                <div className="min-w-0">
                  <p className="break-words font-semibold text-slate-800">
                    {formData.productName || "Product Name"}
                  </p>
                  <p className="mt-1 text-sm text-slate-400">
                    {selectedCategory?.name || "Category name"}
                  </p>
                </div>
                <span className="shrink-0 rounded-full bg-emerald-100 px-2.5 py-1 text-xs font-medium text-emerald-700">
                  {formData.productStatus.replaceAll("-", " ")}
                </span>
              </div>

              <div className="mt-4 flex flex-wrap items-center gap-2">
                <span className="text-xl font-bold text-emerald-700">
                  ৳{discountedPrice.toFixed(2)}
                </span>
                {discount > 0 && regularPrice > 0 && (
                  <span className="text-sm text-slate-400 line-through">
                    ৳{regularPrice.toFixed(2)}
                  </span>
                )}
                {discount > 0 && (
                  <span className="rounded-md bg-rose-50 px-2 py-1 text-xs font-semibold text-rose-600">
                    {discount}% OFF
                  </span>
                )}
              </div>
            </div>
          </div>

          <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
            <div className="flex items-center gap-3">
              <div className="flex size-9 items-center justify-center rounded-lg bg-emerald-50 text-emerald-700">
                <Package size={19} aria-hidden="true" />
              </div>
              <h2 className="font-semibold text-slate-800">Quick Summary</h2>
            </div>

            <div className="mt-5 space-y-4">
              {summaryItems.map(({ label, value, icon: Icon }) => (
                <div key={label} className="flex items-center gap-3 text-sm">
                  <Icon size={16} className="shrink-0 text-slate-400" aria-hidden="true" />
                  <span className="flex-1 text-slate-600">{label}</span>
                  <span className="max-w-36 truncate text-right font-medium capitalize text-slate-700">
                    {value}
                  </span>
                </div>
              ))}
            </div>
          </div>

          <div className="rounded-2xl border border-emerald-100 bg-emerald-50/70 p-5">
            <div className="flex items-start gap-3">
              <Info size={19} className="mt-0.5 shrink-0 text-emerald-700" aria-hidden="true" />
              <div>
                <p className="text-sm font-semibold text-emerald-900">
                  Product tip
                </p>
                <p className="mt-1.5 text-sm leading-6 text-emerald-800/80">
                  Use clear images and accurate product details to help
                  customers make better decisions.
                </p>
              </div>
            </div>
          </div>
        </aside>
      </form>

      <p className="text-center text-xs text-slate-400">
        Freshora Admin Panel · Product Management
      </p>
    </div>
  );
};

export default ProductUploadPage;