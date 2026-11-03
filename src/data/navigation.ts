import type { FooterColumn, NavLink } from "../types";

const links = (labels: string[]): NavLink[] => labels.map((label) => ({ label, href: "#" }));

export const mainNav: NavLink[] = links([
  "Whisky",
  "Wine",
  "Beer",
  "Spirits",
  "RTDs",
  "Gifts",
  "Offers",
  "Brands",
  "Discover",
]);

export const footerColumns: FooterColumn[] = [
  { title: "Shop", links: links(["Whisky", "Wine", "Beer", "Spirits", "RTDs", "Others"]) },
  {
    title: "Customer Care",
    links: links(["Help & Support", "Track My Order", "Returns & Refunds", "FAQs", "Contact Us"]),
  },
  { title: "Company", links: links(["About Us", "Careers", "Blog"]) },
  { title: "Legal", links: links(["Terms & Conditions", "Privacy Policy", "Responsible Drinking"]) },
];
