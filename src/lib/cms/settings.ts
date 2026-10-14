import type { SettingsDef } from "./types";
import { CONTACT_EMAIL, PHONE_DISPLAY, WHATSAPP_NUMBER } from "@/lib/site";

// Site-wide settings blocks. Each is one row in cms_entries (collection = "settings").

export interface ContactSettings {
  email: string;
  phoneDisplay: string;
  whatsapp: string;
  location: string;
  facebook: string;
  instagram: string;
  linkedin: string;
  youtube: string;
  twitter: string;
  github: string;
}

export const contactSettings: SettingsDef<ContactSettings> = {
  kind: "settings",
  key: "contact",
  label: "Contact & social",
  description: "Email, phone, WhatsApp and social links used across the whole site.",
  fields: [
    { name: "email", label: "Contact email", type: "email", required: true, half: true },
    {
      name: "phoneDisplay",
      label: "Phone (as shown)",
      type: "text",
      required: true,
      half: true,
      placeholder: "+880 1XXX-XXXXXX",
    },
    {
      name: "whatsapp",
      label: "WhatsApp number",
      type: "text",
      required: true,
      half: true,
      placeholder: "8801XXXXXXXXX",
      help: "Country code + number, digits only. Used for every WhatsApp button.",
    },
    {
      name: "location",
      label: "Location",
      type: "text",
      half: true,
      placeholder: "Dhaka, Bangladesh",
    },
    { name: "facebook", label: "Facebook URL", type: "url", half: true },
    { name: "instagram", label: "Instagram URL", type: "url", half: true },
    { name: "linkedin", label: "LinkedIn URL", type: "url", half: true },
    { name: "youtube", label: "YouTube URL", type: "url", half: true },
    { name: "twitter", label: "X / Twitter URL", type: "url", half: true },
    { name: "github", label: "GitHub URL", type: "url", half: true },
  ],
  defaults: () => ({
    email: CONTACT_EMAIL,
    phoneDisplay: PHONE_DISPLAY,
    whatsapp: WHATSAPP_NUMBER,
    location: "Dhaka, Bangladesh",
    facebook: "",
    instagram: "",
    linkedin: "",
    youtube: "",
    twitter: "",
    github: "",
  }),
};
