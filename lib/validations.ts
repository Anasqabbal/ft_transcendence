import { z } from "zod";

export const loginSchema = z.object({
  username: z.string()
    .min(1, { message: "Username is required" })
    .max(10, { message: "Username must be at most 10 characters" })
    .regex(/^[a-zA-Z0-9_-]+$/, { message: "Username can only contain letters, numbers, underscores and hyphens" }),
  password: z.string()
    .min(6, { message: "Password must be at least 6 characters" })
    .max(20, { message: "Password must be at most 20 characters" }),
});

export const registerSchema = z.object({
  username: z.string()
    .min(3, { message: "Username must be at least 3 characters" })
    .max(10, { message: "Username must be at most 10 characters" })
    .regex(/^[a-zA-Z0-9_-]+$/, { message: "Username can only contain letters, numbers, underscores and hyphens" }),
  email: z.string()
    .email({ message: "Invalid email format" })
    .max(40, { message: "Email must be at most 40 characters" }),
  password: z.string()
    .min(6, { message: "Password must be at least 6 characters" })
    .max(20, { message: "Password must be at most 20 characters" }),
  confirm_password: z.string()
    .min(6, { message: "Password must be at least 6 characters" })
    .max(20, { message: "Password must be at most 20 characters" }),
}).refine((v: { password: string; confirm_password: string }) => v.password === v.confirm_password, {
  message: "Passwords do not match",
  path: ["confirm_password"],
});

export const editSchema = z.object({
  username: z.string()
    .min(3, { message: "Username must be at least 3 characters" })
    .max(10, { message: "Username must be at most 10 characters" })
    .regex(/^[a-zA-Z0-9_-]+$/, { message: "Username can only contain letters, numbers, underscores and hyphens" }),
  email: z.string()
    .email({ message: "Invalid email format" })
    .max(40, { message: "Email must be at most 40 characters" }),
  o_password: z.string().max(20, { message: "Old password must be at most 20 characters" }).optional().or(z.literal("")),
  password: z.string()
    .min(6, { message: "Password must be at least 6 characters" })
    .max(20, { message: "Password must be at most 20 characters" })
    .optional().or(z.literal("")),
  c_password: z.string()
    .min(6, { message: "Password must be at least 6 characters" })
    .max(20, { message: "Password must be at most 20 characters" })
    .optional().or(z.literal("")),
}).refine((v: { password?: string; c_password?: string }) => {
  if (v.password || v.c_password) {
    return v.password === v.c_password;
  }
  return true;
}, {
  message: "Passwords do not match",
  path: ["c_password"],
});