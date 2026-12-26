import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { revalidatePath } from "next/cache";
import { dbConnect } from "@/src/lib/db/connect";
import { Service } from "@/src/models/Service";
import { requireUser } from "@/src/lib/auth/server";
import { handleApiError, sendOk } from "@/src/lib/api/handler";
import { ApiError } from "@/src/lib/auth/api-errors";
import { checkRateLimit, getClientIpFromHeaders } from "@/src/lib/auth/rate-limit";
import { Types } from "mongoose";

const CMS_WRITE_LIMIT = 30;
const CMS_WRITE_WINDOW_MS = 60 * 1000;

const updateServiceSchema = z.object({
  title: z.string().min(1, "Title is required").max(200, "Title cannot exceed 200 characters").optional(),
  description: z.string().min(1, "Description is required").max(500, "Description cannot exceed 500 characters").optional(),
  overview: z.string().min(1, "Overview is required").max(5000, "Overview cannot exceed 5000 characters").optional(),
  keywords: z
    .array(z.string().min(1, "Keyword cannot be empty").max(60, "Keyword cannot exceed 60 characters"))
    .min(1, "At least one keyword is required")
    .max(20, "Cannot exceed 20 keywords")
    .optional(),
  type: z.enum(["General", "Clinical"], {
    errorMap: () => ({ message: "Type must be either General or Clinical" }),
  }).optional(),
  category: z.enum(
    ["Proteomics", "Genomics", "Metagenomics", "Transcriptions", "Immunoinformatics", "ML and AI"],
    {
      errorMap: () => ({ message: "Invalid service category" }),
    },
  ).optional(),
  image: z.string().optional().or(z.literal("")),
  keyFeatures: z
    .array(z.string().min(1, "Key feature cannot be empty").max(300, "Key feature cannot exceed 300 characters"))
    .min(1, "At least one key feature is required")
    .max(30, "Cannot exceed 30 key features")
    .optional(),
  demoResult: z
    .array(
      z.object({
        media: z.string().min(1, "Media is required for each demo result"),
        description: z.string().min(1, "Description is required").max(500, "Description cannot exceed 500 characters"),
      }),
    )
    .min(1, "At least one demo result is required")
    .max(10, "Cannot exceed 10 demo results")
    .optional(),
  frequentlyAskedQuestions: z
    .array(
      z.object({
        question: z.string().min(1, "Question cannot be empty").max(300, "Question cannot exceed 300 characters"),
        answer: z.string().min(1, "Answer cannot be empty").max(4000, "Answer cannot exceed 4000 characters"),
      }),
    )
    .max(20, "Cannot exceed 20 frequently asked questions")
    .optional(),
  slug: z
    .string()
    .min(1, "Slug is required")
    .max(200, "Slug cannot exceed 200 characters")
    .regex(
      /^[a-z0-9]+(?:-[a-z0-9]+)*$/,
      "Slug must be URL-friendly (lowercase letters, numbers, and hyphens)",
    )
    .optional(),
  status: z.enum(["draft", "published", "archived"]).optional(),
});

function cleanImage(value: string | undefined): string | undefined {
  if (value === undefined || value === "") return undefined;
  if (!Types.ObjectId.isValid(value)) {
    throw new ApiError({ code: "BAD_REQUEST", message: "Invalid image ID" });
  }
  return value;
}

function cleanMediaId(value: string): string {
  if (!Types.ObjectId.isValid(value)) {
    throw new ApiError({ code: "BAD_REQUEST", message: "Invalid media ID" });
  }
  return value;
}

function isDuplicateKeyError(err: unknown): boolean {
  return err instanceof Error && (err as { code?: number }).code === 11000;
}

function isConnectionError(err: unknown): boolean {
  if (!(err instanceof Error)) return false;
  const message = err.message;
  return /server selection|connection|socket timeout|ECONNREFUSED|NetworkTimeout/i.test(message);
}

function applyCmsWriteRateLimit(headers: Headers, userId: string): Response | null {
  const ip = getClientIpFromHeaders(headers);
  const rateLimitResult = checkRateLimit({
    key: `cms-service-write-${userId}-${ip}`,
    max: CMS_WRITE_LIMIT,
    windowMs: CMS_WRITE_WINDOW_MS,
  });
  if (!rateLimitResult.allowed) {
    const retryAfter = rateLimitResult.retryAfterMs ? Math.ceil(rateLimitResult.retryAfterMs / 1000) : 60;
    return new Response(
      JSON.stringify({
        error: {
          code: "TOO_MANY_REQUESTS",
          message: `Too many requests. Please try again in ${retryAfter} seconds.`,
        },
      }),
      {
        status: 429,
        headers: { "content-type": "application/json", "retry-after": String(retryAfter) },
      },
    );
  }
  return null;
}

export async function GET(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> },
) {
  try {
    await dbConnect();
    const { id } = await params;
    const service = await Service.findById(id)
      .populate({
        path: "image",
        select: "url altText",
      })
      .populate({
        path: "demoResult.media",
        select: "url altText",
      })
      .lean()
      .exec();

    if (!service || service.isDeleted || service.status !== "published") {
      throw new ApiError({ code: "NOT_FOUND", message: "Service not found" });
    }
    return sendOk(service);
  } catch (err) {
    if (isConnectionError(err)) {
      return new NextResponse(
        JSON.stringify({
          error: { code: "SERVICE_UNAVAILABLE", message: "Database connection unavailable" },
        }),
        { status: 503, headers: { "content-type": "application/json" } },
      );
    }
    return handleApiError(err);
  }
}

export async function PUT(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> },
) {
  try {
    const user = await requireUser({ allowedRoles: ["admin", "editor"] });
    const rateLimitResponse = applyCmsWriteRateLimit(req.headers, user.id);
    if (rateLimitResponse) return rateLimitResponse;

    await dbConnect();
    const { id } = await params;
    const body = await req.json();
    const data = updateServiceSchema.parse(body);

    const cleanData: Record<string, unknown> = { ...data };
    if (data.image !== undefined) {
      cleanData.image = cleanImage(data.image);
    }
    if (data.demoResult !== undefined) {
      cleanData.demoResult = data.demoResult.map((item) => ({
        media: cleanMediaId(item.media),
        description: item.description.trim(),
      }));
    }

    const service = await Service.findByIdAndUpdate(id, cleanData, {
      new: true,
      runValidators: true,
    })
      .populate({
        path: "image",
        select: "url altText",
      })
      .populate({
        path: "demoResult.media",
        select: "url altText",
      })
      .lean()
      .exec();

    if (!service || service.isDeleted) {
      throw new ApiError({ code: "NOT_FOUND", message: "Service not found" });
    }

    revalidatePath("/services");
    revalidatePath(`/services/${service.slug}`);
    return sendOk(service);
  } catch (err) {
    if (isConnectionError(err)) {
      return new NextResponse(
        JSON.stringify({
          error: { code: "SERVICE_UNAVAILABLE", message: "Database connection unavailable" },
        }),
        { status: 503, headers: { "content-type": "application/json" } },
      );
    }
    if (isDuplicateKeyError(err)) {
      return new NextResponse(
        JSON.stringify({
          error: {
            code: "CONFLICT",
            message: "A service with this slug already exists",
            details: { slug: "A service with this slug already exists" },
          },
        }),
        { status: 409, headers: { "content-type": "application/json" } },
      );
    }
    return handleApiError(err);
  }
}

export async function DELETE(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> },
) {
  try {
    const user = await requireUser({ allowedRoles: ["admin", "editor"] });
    const rateLimitResponse = applyCmsWriteRateLimit(req.headers, user.id);
    if (rateLimitResponse) return rateLimitResponse;

    await dbConnect();
    const { id } = await params;
    const service = await Service.findByIdAndUpdate(
      id,
      { isDeleted: true },
      { new: true },
    )
      .lean()
      .exec();

    if (!service) {
      throw new ApiError({ code: "NOT_FOUND", message: "Service not found" });
    }

    revalidatePath("/services");
    revalidatePath(`/services/${String(service.slug)}`);
    return sendOk({ success: true });
  } catch (err) {
    if (isConnectionError(err)) {
      return new NextResponse(
        JSON.stringify({
          error: { code: "SERVICE_UNAVAILABLE", message: "Database connection unavailable" },
        }),
        { status: 503, headers: { "content-type": "application/json" } },
      );
    }
    return handleApiError(err);
  }
}
