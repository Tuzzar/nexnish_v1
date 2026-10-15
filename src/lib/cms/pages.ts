import { ESTIMATOR_ADDONS, PROJECT_TYPES } from "@/lib/content/estimator";
import type { SettingsDef } from "./types";

// Page-level content blocks editable in Admin → Settings.

export interface AboutSettings {
  cards: { icon: string; title: string; body: string }[];
  storyTitle: string;
  storyBody: string;
  stats: { value: string; label: string }[];
  founderName: string;
  founderRole: string;
  founderBio: string;
  founderPhoto: string;
  founderLink: string;
}

export const aboutSettings: SettingsDef<AboutSettings> = {
  kind: "settings",
  key: "about",
  label: "About page",
  description:
    "Cards, story, numbers and founder section on /about. Title and intro are under “About, contact & footer text”.",
  fields: [
    {
      name: "cards",
      label: "Value cards",
      type: "objects",
      fields: [
        { name: "icon", label: "Icon", type: "icon", half: true },
        { name: "title", label: "Title", type: "text", half: true },
        { name: "body", label: "Text", type: "textarea" },
      ],
    },
    { name: "storyTitle", label: "Story heading", type: "text" },
    { name: "storyBody", label: "Story text", type: "textarea" },
    {
      name: "stats",
      label: "Numbers",
      type: "objects",
      help: "Use {projects}, {tools}, {services} or {products} for live counts.",
      fields: [
        { name: "value", label: "Value", type: "text", half: true },
        { name: "label", label: "Label", type: "text", half: true },
      ],
    },
    {
      name: "founderName",
      label: "Founder name",
      type: "text",
      half: true,
      help: "Leave empty to hide the founder section.",
    },
    { name: "founderRole", label: "Founder role / location", type: "text", half: true },
    { name: "founderBio", label: "Founder bio", type: "textarea" },
    {
      name: "founderPhoto",
      label: "Founder photo",
      type: "image",
      help: "Square photo. Leave empty to show initials.",
    },
    { name: "founderLink", label: "Founder website", type: "url", half: true },
  ],
  defaults: () => ({
    cards: [
      {
        icon: "target",
        title: "Our mission",
        body: "Make great digital tools and templates affordable for everyone.",
      },
      {
        icon: "heart",
        title: "What we value",
        body: "Craft, honesty, and helping people ship the thing they've been dreaming about.",
      },
      {
        icon: "rocket",
        title: "How we work",
        body: "Small Dhaka-based team, fast iteration, transparent pricing. No fluff, no upsells.",
      },
    ],
    storyTitle: "A studio, not a factory.",
    storyBody:
      "NexNish started with one goal: build the kind of digital products and services we ourselves wished existed — beautifully designed, honestly priced, and genuinely useful. Whether you need a custom website, a downloadable template, or a free tool to get unstuck, we've got you.",
    stats: [
      { value: "6+", label: "Years building websites" },
      { value: "{projects}", label: "Live client sites" },
      { value: "{tools}", label: "Free browser tools" },
      { value: "{services}", label: "Core services" },
    ],
    founderName: "Ibrahim Kholilullah",
    founderRole: "Web designer & developer · Dhaka, Bangladesh",
    founderBio:
      "Ibrahim has spent 6+ years helping businesses grow online with modern, fast and user-friendly websites — from e-commerce stores and institutes to artist studios and personal brands. NexNish is where those projects, digital products and free tools come together under one roof, with the same standards and more hands on deck.",
    founderPhoto: "",
    founderLink: "https://ibrahimkholilullah.com/",
  }),
};

export interface EstimatorSettings {
  projectTypes: { name: string; desc: string; basePrice: number; baseDays: number }[];
  addons: { name: string; price: number; extraDays: number }[];
}

export const estimatorSettings: SettingsDef<EstimatorSettings> = {
  kind: "settings",
  key: "estimator",
  label: "Project estimator",
  description: "Project types, add-ons, prices and timelines in the homepage estimator.",
  fields: [
    {
      name: "projectTypes",
      label: "Project types",
      type: "objects",
      fields: [
        { name: "name", label: "Name", type: "text" },
        { name: "desc", label: "Description", type: "textarea" },
        { name: "basePrice", label: "Base price (৳)", type: "number", half: true },
        { name: "baseDays", label: "Base days", type: "number", half: true },
      ],
    },
    {
      name: "addons",
      label: "Add-ons",
      type: "objects",
      help: "Extra days can be negative (e.g. rush delivery).",
      fields: [
        { name: "name", label: "Name", type: "text" },
        { name: "price", label: "Price (৳)", type: "number", half: true },
        { name: "extraDays", label: "Extra days", type: "number", half: true },
      ],
    },
  ],
  defaults: () => ({
    projectTypes: PROJECT_TYPES.map(({ name, desc, basePrice, baseDays }) => ({
      name,
      desc,
      basePrice,
      baseDays,
    })),
    addons: ESTIMATOR_ADDONS.map(({ name, price, extraDays }) => ({ name, price, extraDays })),
  }),
};
