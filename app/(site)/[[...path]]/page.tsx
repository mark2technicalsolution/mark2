import type { Metadata } from "next";
import { notFound } from "next/navigation";
import * as home from "@/components/pages/home";
import * as about from "@/components/pages/about";
import * as blog from "@/components/pages/blog";
import * as careers from "@/components/pages/careers";
import * as clients from "@/components/pages/clients";
import * as contact from "@/components/pages/contact";
import * as portfolio from "@/components/pages/portfolio";
import * as pricing from "@/components/pages/pricing";
import * as privacy from "@/components/pages/privacy";
import * as products from "@/components/pages/products";
import * as services from "@/components/pages/services";
import * as team from "@/components/pages/team";
import * as terms from "@/components/pages/terms";

export const revalidate = 300;
export const dynamicParams = true;
export function generateStaticParams() {
  return [];
}

type Entry = {
  default: () => React.ReactNode | Promise<React.ReactNode>;
  metadata?: Metadata;
  generateMetadata?: () => Promise<Metadata>;
};

const pages: Record<string, Entry> = {
  "": home,
  about,
  blog,
  careers,
  clients,
  contact,
  portfolio,
  pricing,
  privacy,
  products,
  services,
  team,
  terms,
};

type Props = { params: Promise<{ path?: string[] }> };

async function entry({ params }: Props) {
  const { path = [] } = await params;
  const key = path.join("/");
  if (!Object.hasOwn(pages, key)) notFound();
  return pages[key];
}

export async function generateMetadata(props: Props): Promise<Metadata> {
  const page = await entry(props);
  return page.generateMetadata ? page.generateMetadata() : page.metadata || {};
}

export default async function Page(props: Props) {
  const page = await entry(props);
  return page.default();
}
